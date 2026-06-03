import { handleChat }     from "./chatHandler.js";
import { handleRoomJoin } from "./roomHandler.js";
import logger             from "../utils/logger.js";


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
   
    default:
      logger.warn(`Unknown message type: ${msg.type}`);
  }
}