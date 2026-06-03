import db from "../storage/database.js";

// ── Prepared statements ───────────────────────────────────────────

const getAllRooms = db.prepare(`
  SELECT name, creator_username, created_at
  FROM   rooms
  ORDER  BY created_at ASC
`);

const getRoomByName = db.prepare(`
  SELECT name, creator_username, created_at
  FROM   rooms
  WHERE  name = ?
`);

const insertRoom = db.prepare(`
  INSERT OR IGNORE INTO rooms (name, creator_username)
  VALUES (?, ?)
`);

const deleteRoomRecord = db.prepare(`
  DELETE FROM rooms WHERE name = ?
`);

const deleteRoomMessages = db.prepare(`
  DELETE FROM messages WHERE room_name = ?
`);

const deleteRoomFiles = db.prepare(`
  DELETE FROM files WHERE room_name = ?
`);

const getFilePaths = db.prepare(`
  SELECT file_path FROM files WHERE room_name = ?
`);

// ── Exports ───────────────────────────────────────────────────────

export function listRooms() {
  return getAllRooms.all();
}

export function getRoom(name) {
  return getRoomByName.get(name) || null;
}

export function createRoom(name, creatorUsername) {
  const result = insertRoom.run(name, creatorUsername);
  // changes === 0 means the room already existed (INSERT OR IGNORE)
  return result.changes > 0;
}

export function ensureRoom(name) {
  insertRoom.run(name, "system");
}

export function doesRoomExist(name) {
  return !!getRoomByName.get(name);
}

// Returns file paths so the caller can delete physical files from disk
export function getFilePathsForRoom(name) {
  return getFilePaths.all(name).map((row) => row.file_path);
}

// Deletes room record + all messages + all file metadata in one transaction.
// Physical file deletion and ChromaDB cleanup happen in roomDeletionService.js
// which calls this after handling those two steps.
export function deleteRoomData(name) {
  const deleteAll = db.transaction(() => {
    deleteRoomFiles.run(name);
    deleteRoomMessages.run(name);
    deleteRoomRecord.run(name);
  });
  deleteAll();
}