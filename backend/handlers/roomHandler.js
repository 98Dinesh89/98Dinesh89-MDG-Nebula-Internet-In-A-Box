import logger                from "../utils/logger.js";
import { broadcastUserList } from "../websocket/wsServer.js";
import { getHistory }        from "../repositories/messageRepo.js";
import { getFilesByRoomName } from "../repositories/fileRepo.js";
import { ensureRoom }        from "../repositories/roomRepo.js";

export function handleRoomJoin(ws, msg, rooms, clientMap) {
  const { username, room } = msg;

  // Remove from old room if switching
  const existing = clientMap.get(ws);
  if (existing) {
    const oldRoom = rooms.get(existing.room);
    if (oldRoom) {
      oldRoom.delete(existing.username);
      broadcastUserList(existing.room, rooms);
    }
  }

  const roomMap = rooms.get(room);
  if (!roomMap) {
    ws.send(JSON.stringify({
      type:      "error",
      text:      `Room "${room}" does not exist`,
      timestamp: new Date().toISOString(),
    }));
    return;
  }

  roomMap.set(username, ws);
  clientMap.set(ws, { username, room });

  ensureRoom(room);

  logger.info(`${username} joined ${room}`);

  // Fetch messages and files separately, merge and sort by timestamp
  // so files appear in the correct position relative to messages
  const messages = getHistory(room);
  const files    = getFilesByRoomName(room);

  const history  = [...messages, ...files].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  );

  if (history.length > 0) {
    ws.send(JSON.stringify({
      type:     "room_history",
      room,
      messages: history,
    }));
  }

  // Confirm join to this user
  ws.send(JSON.stringify({
    type:      "system",
    text:      `You joined #${room}`,
    timestamp: new Date().toISOString(),
  }));

  // Announce to everyone else
  const joinMsg = JSON.stringify({
    type:      "room_join",
    username,
    room,
    text:      `${username} joined #${room}`,
    timestamp: new Date().toISOString(),
  });

  roomMap.forEach((clientWs, name) => {
    if (name !== username) clientWs.send(joinMsg);
  });

  broadcastUserList(room, rooms);
}