import fs   from "fs";
import http from "http";
import logger from "../utils/logger.js";
import {
  getRoom,
  getFilePathsForRoom,
  deleteRoomData,
} from "../repositories/roomRepo.js";



export async function deleteRoom(roomName, requestingUsername) {

  const room = getRoom(roomName);

  if (!room) {
    return { ok: false, error: "Room does not exist" };
  }

  if (room.creator_username !== "system" &&
      room.creator_username !== requestingUsername) {
    return { ok: false, error: "Only the room creator can delete this room" };
  }


  const filePaths = getFilePathsForRoom(roomName);


  let deletedFiles = 0;
  for (const filePath of filePaths) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        deletedFiles++;
      }
    } catch (err) {
      
      logger.warn(`[Delete] Could not delete file ${filePath}: ${err.message}`);
    }
  }
  logger.info(`[Delete] Removed ${deletedFiles} files from disk for #${roomName}`);

 
  await deleteChromaEmbeddings(roomName);

  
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
      
      logger.warn("[Delete] ChromaDB service unreachable, skipping embedding cleanup");
      resolve();
    });

    req.write(body);
    req.end();
  });
}