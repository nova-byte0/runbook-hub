const { DatabaseSync } = require("node:sqlite"); // built into Node 22+, no native deps
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

const db = new DatabaseSync(path.join(DATA_DIR, "runbooks.db"));
db.exec("PRAGMA journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS runbooks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    service TEXT NOT NULL DEFAULT 'general',
    severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low','medium','high','critical')),
    tags TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE VIRTUAL TABLE IF NOT EXISTS runbooks_fts USING fts5(
    title, body, tags, content='runbooks', content_rowid='id'
  );

  CREATE TRIGGER IF NOT EXISTS runbooks_ai AFTER INSERT ON runbooks BEGIN
    INSERT INTO runbooks_fts(rowid, title, body, tags)
    VALUES (new.id, new.title, new.body, new.tags);
  END;

  CREATE TRIGGER IF NOT EXISTS runbooks_ad AFTER DELETE ON runbooks BEGIN
    INSERT INTO runbooks_fts(runbooks_fts, rowid, title, body, tags)
    VALUES ('delete', old.id, old.title, old.body, old.tags);
  END;

  CREATE TRIGGER IF NOT EXISTS runbooks_au AFTER UPDATE ON runbooks BEGIN
    INSERT INTO runbooks_fts(runbooks_fts, rowid, title, body, tags)
    VALUES ('delete', old.id, old.title, old.body, old.tags);
    INSERT INTO runbooks_fts(rowid, title, body, tags)
    VALUES (new.id, new.title, new.body, new.tags);
  END;
`);

// Seed a first runbook so the UI isn't empty on first run
const count = db.prepare("SELECT COUNT(*) AS n FROM runbooks").get().n;
if (count === 0) {
  db.prepare(
    `INSERT INTO runbooks (title, service, severity, tags, body) VALUES (?, ?, ?, ?, ?)`
  ).run(
    "Example: Service restart procedure",
    "example-service",
    "medium",
    "restart,example",
    [
      "1. Confirm the alert is not a false positive (check dashboard).",
      "2. Notify the on-call channel before acting.",
      "3. Restart the service: `systemctl restart example-service`.",
      "4. Verify health endpoint returns 200 within 60s.",
      "5. If restart fails twice, escalate to Tier 2 and open an incident.",
    ].join("\n")
  );
}

module.exports = db;
