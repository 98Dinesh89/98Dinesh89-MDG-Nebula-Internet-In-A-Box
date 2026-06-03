import { handleChat }     from "./chatHandler.js";
import { handleRoomJoin } from "./roomHandler.js";
import logger             from "../utils/logger.js";

// Pure router. Adding Day 4/5 message types = one new import + one new case.
export function handleMessage(ws, rawData, rooms, clientMap) {
  let msg;
  try {
    msg = JSON.parse(rawData.toString());
  } catch {
    logger.warn("Non-JSON message received");
    return;
  }

  switch (msg.type) {
    case "room_join":
      handleRoomJoin(ws, msg, rooms, clientMap);
      break;
    case "chat":
      handleChat(ws, msg, rooms, clientMap);
      break;
    // file_meta is broadcast by fileHandler.js over HTTP upload response,
    // NOT received from the client via WebSocket.
    // This keeps file bytes off the WebSocket entirely.
    default:
      logger.warn(`Unknown message type: ${msg.type}`);
  }
}