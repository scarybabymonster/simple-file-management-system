const path = require('path');
const fs = require('fs');
// SQLite support is built into Node.js (22.13 or newer), so there is nothing native to compile.
const { DatabaseSync } = require('node:sqlite');

// DB_PATH lets Docker/hosting mount a persistent volume. ':memory:' is used by the tests.
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'notes.db');
if (dbPath !== ':memory:') {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    content    TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

module.exports = db;
