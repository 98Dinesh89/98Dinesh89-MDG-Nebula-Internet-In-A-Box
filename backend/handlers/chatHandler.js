import logger           from "../utils/logger.js";
import { saveMessage }  from "../repositories/messageRepo.js";

export function handleChat(ws, msg, rooms, clientMap) {
  const client = clientMap.get(ws);

  if (!client) {
    ws.send(JSON.stringify({
      type:      "error",
      text:      "You must join a room before sending messages",
      timestamp: new Date().toISOString(),
    }));
    return;
  }

  const { room } = client;
  const roomMap  = rooms.get(room);
  if (!roomMap) return;

  logger.info(`[${room}] ${msg.username}: ${msg.text}`);

  const outgoing = {
    type:      "chat",
    username:  msg.username,
    room,
    text:      msg.text,
    timestamp: msg.timestamp || new Date().toISOString(),
  };

  // Broadcast to everyone in the room
  roomMap.forEach((clientWs) => clientWs.send(JSON.stringify(outgoing)));

  // Persist to SQLite — synchronous, fast, never blocks WS
  saveMessage({
    room,
    username:  msg.username,
    text:      msg.text,
    timestamp: outgoing.timestamp,
  });
}