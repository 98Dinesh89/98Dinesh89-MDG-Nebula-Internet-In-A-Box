import { WebSocketServer } from "ws";
import { handleMessage }   from "../handlers/messageHandler.js";
import { listRooms }       from "../repositories/roomRepo.js";
import logger              from "../utils/logger.js";

// rooms: Map<roomName, Map<username, WebSocket>>
// This is rebuilt from SQLite on every server startup.
// SQLite is the source of truth — this Map is just the live connection cache.
export const rooms = new Map();

export const clientMap = new Map();

// Load all persisted rooms from SQLite into the in-memory Map.
// Called once on startup so existing rooms are immediately joinable.
export function loadRoomsFromDB() {
  const dbRooms = listRooms();
  dbRooms.forEach((room) => {
    if (!rooms.has(room.name)) {
      rooms.set(room.name, new Map());
    }
  });
  logger.info(`Loaded ${dbRooms.length} rooms from database`);
}

// Broadcast a message to every connected client across all rooms.
// Used for room_created and room_deleted events so all lobbies update.
export function broadcastToAll(msgObject) {
  const outgoing = JSON.stringify(msgObject);
  rooms.forEach((roomMap) => {
    roomMap.forEach((ws) => {
      if (ws.readyState === 1) ws.send(outgoing);
    });
  });
}

export function broadcastUserList(room, roomsMap) {
  const roomMap = roomsMap.get(room);
  if (!roomMap) return;

  const users = Array.from(roomMap.keys());
  const msg   = JSON.stringify({ type: "user_list", room, users });
  roomMap.forEach((ws) => {
    if (ws.readyState === 1) ws.send(msg);
  });
}

export function initWebSocketServer(httpServer) {
  // Load rooms from DB before accepting any connections
  loadRoomsFromDB();

  const wss = new WebSocketServer({ server: httpServer });

  wss.on("connection", (ws) => {
    logger.info("New client connected");

    ws.on("message", (data) => handleMessage(ws, data, rooms, clientMap));

    ws.on("close", () => {
      const client = clientMap.get(ws);
      if (!client) return;

      const { username, room } = client;
      const roomMap = rooms.get(room);

      if (roomMap) {
        roomMap.delete(username);

        const leaveMsg = JSON.stringify({
          type:      "room_leave",
          username,
          room,
          text:      `${username} left #${room}`,
          timestamp: new Date().toISOString(),
        });
        roomMap.forEach((clientWs) => {
          if (clientWs.readyState === 1) clientWs.send(leaveMsg);
        });

        broadcastUserList(room, rooms);
      }

      clientMap.delete(ws);
      logger.info(`${username} disconnected from #${room}`);
    });

    ws.on("error", (err) => logger.error(err.message));
  });

  logger.info("WebSocket server ready");
  return wss;
}