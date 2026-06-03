import { Router } from "express";
import {
  listRooms,
  createRoom,
  doesRoomExist,
  getRoom,
} from "../repositories/roomRepo.js";
import { deleteRoom }      from "../services/roomDeletionService.js";
import { rooms, broadcastToAll } from "../websocket/wsServer.js";

const router = Router();

// GET /api/rooms
router.get("/rooms", (_req, res) => {
  const dbRooms = listRooms();
  const result  = dbRooms.map((room) => {
    const onlineMap = rooms.get(room.name);
    const online    = onlineMap ? onlineMap.size : 0;
    return {
      name:            room.name,
      creatorUsername: room.creator_username,
      createdAt:       room.created_at,
      online,
    };
  });
  res.json({ ok: true, rooms: result });
});

// POST /api/rooms
router.post("/rooms", (req, res) => {
  const { name, creatorUsername } = req.body;

  if (!name || !creatorUsername) {
    return res.status(400).json({ error: "name and creatorUsername are required" });
  }

  const clean = name.trim().toLowerCase().replace(/\s+/g, "-");
  if (!/^[a-z0-9-]{2,30}$/.test(clean)) {
    return res.status(400).json({
      error: "Room name must be 2-30 characters, letters, numbers, and hyphens only",
    });
  }

  if (doesRoomExist(clean)) {
    return res.status(409).json({ error: `#${clean} already exists` });
  }

  createRoom(clean, creatorUsername);
  rooms.set(clean, new Map());

  broadcastToAll({
    type:            "room_created",
    name:            clean,
    creatorUsername,
    online:          0,
    createdAt:       new Date().toISOString(),
  });

  res.json({ ok: true, name: clean });
});

// DELETE /api/rooms/:name
router.delete("/rooms/:name", async (req, res) => {
  const { name }               = req.params;
  const { requestingUsername } = req.body;

  if (!requestingUsername) {
    return res.status(400).json({ error: "requestingUsername is required" });
  }

  const onlineMap = rooms.get(name);
  const online    = onlineMap ? onlineMap.size : 0;

  if (online > 1) {
    return res.status(409).json({
      error: `Cannot delete #${name} — ${online} users are currently online`,
    });
  }

  const result = await deleteRoom(name, requestingUsername);
  if (!result.ok) {
    return res.status(403).json({ error: result.error });
  }

  // ── CRITICAL ORDER ────────────────────────────────────────────
  // Broadcast BEFORE removing from the Map.
  // broadcastToAll iterates the rooms Map — if we delete first,
  // the users in this room are already gone and nobody gets notified.
  broadcastToAll({
    type: "room_deleted",
    name,
  });

  // NOW remove from memory AFTER broadcast has been sent
  rooms.delete(name);

  res.json({ ok: true });
});

export default router;