import Database from "better-sqlite3";
import path     from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import logger from "../utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR    = path.join(__dirname, "../data");
const DB_PATH   = path.join(DB_DIR, "iiab.db");

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR);

const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    name             TEXT    NOT NULL UNIQUE,
    creator_username TEXT    NOT NULL DEFAULT 'system',
    created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    room_name  TEXT    NOT NULL,
    username   TEXT    NOT NULL,
    text       TEXT    NOT NULL,
    timestamp  TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS files (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    room_name  TEXT    NOT NULL,
    username   TEXT    NOT NULL,
    file_name  TEXT    NOT NULL,
    file_path  TEXT    NOT NULL,
    file_url   TEXT    NOT NULL,
    file_type  TEXT    NOT NULL,
    file_size  INTEGER NOT NULL,
    timestamp  TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reports (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_username TEXT    NOT NULL,
    reported_username TEXT    NOT NULL,
    room_name         TEXT    NOT NULL,
    reason            TEXT    NOT NULL,
    created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_messages_room
    ON messages(room_name, created_at);

  CREATE INDEX IF NOT EXISTS idx_files_room
    ON files(room_name, created_at);

  CREATE INDEX IF NOT EXISTS idx_reports_reported
    ON reports(reported_username);
`);

// Migration: add creator_username to rooms if it doesn't exist yet.
// This handles the case where the table was created by an earlier version
// of the app that didn't have this column.
// ALTER TABLE ADD COLUMN is safe to run multiple times — it only fails
// if the column already exists, so we catch and ignore that error.
try {
  db.exec(`ALTER TABLE rooms ADD COLUMN creator_username TEXT NOT NULL DEFAULT 'system'`);
  logger.info("Migration: added creator_username to rooms");
} catch {
  // Column already exists — this is expected on all runs after the first
}

// Seed default rooms with 'system' as creator.
// INSERT OR IGNORE means this is safe to run on every startup —
// existing rows are never touched.
const insertRoom = db.prepare(`
  INSERT OR IGNORE INTO rooms (name, creator_username) VALUES (?, ?)
`);

["general", "study", "random"].forEach((name) => {
  insertRoom.run(name, "system");
});

logger.info("SQLite database ready");

export default db;