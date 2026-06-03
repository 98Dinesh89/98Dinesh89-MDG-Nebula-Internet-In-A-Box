import db from "../storage/database.js";

const insertFile = db.prepare(`
  INSERT INTO files
    (room_name, username, file_name, file_path, file_url, file_type, file_size, timestamp)
  VALUES
    (@room_name, @username, @file_name, @file_path, @file_url, @file_type, @file_size, @timestamp)
`);

const getFilesByRoom = db.prepare(`
  SELECT username, file_name, file_url, file_type, file_size, timestamp
  FROM   files
  WHERE  room_name = ?
  ORDER  BY created_at ASC
`);

export function saveFile({
  room, username, fileName, filePath,
  fileUrl, fileType, fileSize, timestamp,
}) {
  insertFile.run({
    room_name: room,
    username,
    file_name:  fileName,
    file_path:  filePath,
    file_url:   fileUrl,
    file_type:  fileType,
    file_size:  fileSize,
    timestamp,
  });
}

export function getFilesByRoomName(room) {
  return getFilesByRoom.all(room).map((row) => ({
    type:      "file_meta",
    username:  row.username,
    fileName:  row.file_name,
    fileUrl:   row.file_url,
    fileType:  row.file_type,
    fileSize:  row.file_size,
    timestamp: row.timestamp,
  }));
}