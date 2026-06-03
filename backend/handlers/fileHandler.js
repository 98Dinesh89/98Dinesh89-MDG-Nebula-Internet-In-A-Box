import path    from "path";
import http    from "http";
import logger  from "../utils/logger.js";
import { rooms } from "../websocket/wsServer.js";
import { saveFile } from "../repositories/fileRepo.js";

function indexFile(req, fileMeta) {
  const body = JSON.stringify({
    filePath:  req.file.path,
    fileName:  req.file.originalname,
    fileUrl:   fileMeta.fileUrl,
    fileType:  req.file.mimetype,
    room:      req.body.room,
    username:  req.body.username,
    timestamp: fileMeta.timestamp,
  });

  const options = {
    hostname: "localhost",
    port:     8001,
    path:     "/api/index",
    method:   "POST",
    headers: {
      "Content-Type":   "application/json",
      "Content-Length": Buffer.byteLength(body),
    },
  };

  const pythonReq = http.request(options, (pythonRes) => {
    let data = "";
    pythonRes.on("data", (chunk) => { data += chunk; });
    pythonRes.on("end", () => {
      try {
        const parsed = JSON.parse(data);
        if (parsed.ok) logger.info(`[Search] Indexed: ${req.file.originalname}`);
        else logger.warn(`[Search] Index failed: ${JSON.stringify(parsed)}`);
      } catch {
        logger.warn("[Search] Could not parse index response");
      }
    });
  });

  pythonReq.on("error", () => {
    logger.warn("[Search] Could not reach index service — is Python running?");
  });

  pythonReq.write(body);
  pythonReq.end();
}

export function handleFileUpload(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "No file received" });
  }

  const { username, room } = req.body;
  if (!username || !room) {
    return res.status(400).json({ error: "username and room are required" });
  }

  const host    = `${req.protocol}://${req.get("host")}`;
  const fileUrl = `${host}/uploads/${req.file.filename}`;

  const fileMeta = {
    type:      "file_meta",
    username,
    room,
    fileName:  req.file.originalname,
    fileSize:  req.file.size,
    fileType:  req.file.mimetype,
    fileUrl,
    timestamp: new Date().toISOString(),
  };

  // Broadcast via WebSocket
  const roomMap = rooms.get(room);
  if (roomMap) {
    roomMap.forEach((clientWs) => clientWs.send(JSON.stringify(fileMeta)));
    logger.info(`[${room}] ${username} shared ${req.file.originalname}`);
  }

  // Persist file metadata to SQLite
  saveFile({
    room,
    username,
    fileName:  req.file.originalname,
    filePath:  req.file.path,
    fileUrl,
    fileType:  req.file.mimetype,
    fileSize:  req.file.size,
    timestamp: fileMeta.timestamp,
  });

  // Index for semantic search (fire and forget)
  indexFile(req, fileMeta);

  res.json({ ok: true, ...fileMeta });
}