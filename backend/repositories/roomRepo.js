import db from "../storage/database.js";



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


export function listRooms() {
  return getAllRooms.all();
}

export function getRoom(name) {
  return getRoomByName.get(name) || null;
}

export function createRoom(name, creatorUsername) {
  const result = insertRoom.run(name, creatorUsername);
  
  return result.changes > 0;
}

export function ensureRoom(name) {
  insertRoom.run(name, "system");
}

export function doesRoomExist(name) {
  return !!getRoomByName.get(name);
}


export function getFilePathsForRoom(name) {
  return getFilePaths.all(name).map((row) => row.file_path);
}


export function deleteRoomData(name) {
  const deleteAll = db.transaction(() => {
    deleteRoomFiles.run(name);
    deleteRoomMessages.run(name);
    deleteRoomRecord.run(name);
  });
  deleteAll();
}