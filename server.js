const express = require("express");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

const getRunbook = db.prepare("SELECT * FROM runbooks WHERE id = ?");

function validate(body) {
  const errors = [];
  if (!body.title || !body.title.trim()) errors.push("title is required");
  if (!body.body || !body.body.trim()) errors.push("body is required");
  if (body.severity && !["low", "medium", "high", "critical"].includes(body.severity))
    errors.push("severity must be low|medium|high|critical");
  return errors;
}

app.get("/api/runbooks", (req, res) => {
  const { tag } = req.query;
  let rows;
  if (tag) {
    rows = db
      .prepare("SELECT * FROM runbooks WHERE ',' || tags || ',' LIKE ? ORDER BY updated_at DESC")
      .all(`%,${tag},%`);
  } else {
    rows = db.prepare("SELECT * FROM runbooks ORDER BY updated_at DESC").all();
  }
  res.json(rows);
});

app.get("/api/runbooks/:id", (req, res) => {
  const row = getRunbook.get(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  res.json(row);
});

app.post("/api/runbooks", (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const { title, service = "general", severity = "low", tags = "", body } = req.body;
  const info = db
    .prepare("INSERT INTO runbooks (title, service, severity, tags, body) VALUES (?, ?, ?, ?, ?)")
    .run(title.trim(), service, severity, tags, body);
  res.status(201).json(getRunbook.get(info.lastInsertRowid));
});

app.put("/api/runbooks/:id", (req, res) => {
  const existing = getRunbook.get(req.params.id);
  if (!existing) return res.status(404).json({ error: "not found" });
  const merged = { ...existing, ...req.body };
  const errors = validate(merged);
  if (errors.length) return res.status(400).json({ errors });
  db.prepare(
    `UPDATE runbooks SET title = ?, service = ?, severity = ?, tags = ?, body = ?,
     updated_at = datetime('now') WHERE id = ?`
  ).run(merged.title, merged.service, merged.severity, merged.tags, merged.body, req.params.id);
  res.json(getRunbook.get(req.params.id));
});

app.delete("/api/runbooks/:id", (req, res) => {
  const info = db.prepare("DELETE FROM runbooks WHERE id = ?").run(req.params.id);
  if (!info.changes) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

app.get("/api/search", (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);
  // Quote each term so FTS5 operators and punctuation in user input are matched
  // literally; the trailing * keeps prefix matching for search-as-you-type.
  const match = q
    .split(/\s+/)
    .map((term) => `"${term.replace(/"/g, '""')}"*`)
    .join(" ");
  const rows = db
    .prepare(
      `SELECT r.*, snippet(runbooks_fts, 1, char(2), char(3), '…', 12) AS snippet
       FROM runbooks_fts f JOIN runbooks r ON r.id = f.rowid
       WHERE runbooks_fts MATCH ? ORDER BY rank LIMIT 25`
    )
    .all(match);
  res.json(rows);
});

app.listen(PORT, () => console.log(`Runbook Hub listening on http://localhost:${PORT}`));
