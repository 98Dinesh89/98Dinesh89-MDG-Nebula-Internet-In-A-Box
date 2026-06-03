import fs   from "fs";
import http from "http";
import logger from "../utils/logger.js";
import {
  getRoom,
  getFilePathsForRoom,
  deleteRoomData,
} from "../repositories/roomRepo.js";

// Cascade delete a room in the correct order:
// 1. Verify room exists and requester is the creator
// 2. Get file paths before deleting DB records
// 3. Delete physical files from disk
// 4. Delete ChromaDB embeddings
// 5. Delete SQLite records (room + messages + files) in one transaction
//
// If any step fails, we log the error and continue.
// We never abort the whole deletion because a file was already removed
// or ChromaDB was unreachable.

export async function deleteRoom(roomName, requestingUsername) {
  // ── Step 1: verify ownership ──────────────────────────────────
  const room = getRoom(roomName);

  if (!room) {
    return { ok: false, error: "Room does not exist" };
  }

  if (room.creator_username !== "system" &&
      room.creator_username !== requestingUsername) {
    return { ok: false, error: "Only the room creator can delete this room" };
  }

  // ── Step 2: collect file paths before deleting DB records ─────
  const filePaths = getFilePathsForRoom(roomName);

  // ── Step 3: delete physical files from disk ───────────────────
  let deletedFiles = 0;
  for (const filePath of filePaths) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        deletedFiles++;
      }
    } catch (err) {
      // Log but continue — a missing file shouldn't block room deletion
      logger.warn(`[Delete] Could not delete file ${filePath}: ${err.message}`);
    }
  }
  logger.info(`[Delete] Removed ${deletedFiles} files from disk for #${roomName}`);

  // ── Step 4: delete ChromaDB embeddings ────────────────────────
  await deleteChromaEmbeddings(roomName);

  // ── Step 5: delete SQLite records in one transaction ─────────
  deleteRoomData(roomName);
  logger.info(`[Delete] Room #${roomName} fully deleted`);

  return { ok: true };
}

function deleteChromaEmbeddings(roomName) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ room: roomName });

    const options = {
      hostname: "localhost",
      port:     8001,
      path:     "/api/delete-room",
      method:   "POST",
      headers: {
        "Content-Type":   "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.ok) {
            logger.info(`[Delete] ChromaDB embeddings removed for #${roomName}`);
          }
        } catch {
          logger.warn("[Delete] Could not parse ChromaDB response");
        }
        resolve();
      });
    });

    req.on("error", () => {
      // Python service might be down — log and continue
      logger.warn("[Delete] ChromaDB service unreachable, skipping embedding cleanup");
      resolve();
    });

    req.write(body);
    req.end();
  });
}