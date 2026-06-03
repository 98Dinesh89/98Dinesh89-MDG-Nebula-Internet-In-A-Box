import db from "../storage/database.js";

const insertMessage = db.prepare(`
  INSERT INTO messages (room_name, username, text, timestamp)
  VALUES (@room_name, @username, @text, @timestamp)
`);

const getRecentMessages = db.prepare(`
  SELECT username, text, timestamp
  FROM   messages
  WHERE  room_name = ?
  ORDER  BY created_at DESC
  LIMIT  50
`);

export function saveMessage({ room, username, text, timestamp }) {
  insertMessage.run({
    room_name: room,
    username,
    text,
    timestamp,
  });
}

export function getHistory(room) {
 
  const rows = getRecentMessages.all(room);
  return rows.reverse().map((row) => ({
    type:      "chat",
    username:  row.username,
    text:      row.text,
    timestamp: row.timestamp,
  }));
}