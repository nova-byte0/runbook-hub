# Runbook Hub

A lightweight knowledge base for on-call runbooks and incident postmortems, with full-text search and tagging. Built by an SRE who got tired of tribal knowledge living in chat threads.

## Why

When production breaks at 2 AM, the fix is usually something a teammate already figured out six months ago. Runbook Hub gives that knowledge a home: searchable, tagged, and fast.

## Features

- **Runbooks** — step-by-step operational procedures with severity levels and service tags
- **Full-text search** — SQLite FTS5 under the hood, instant results
- **Tagging** — filter by service, severity, or team
- **Postmortems** — blameless incident writeups linked to the runbooks they produced *(roadmap)*

## Stack

- Node.js 22+ + Express (REST API)
- SQLite with FTS5 via Node's built-in `node:sqlite` (zero dependencies, zero config)
- Vanilla JS frontend (no build step)

## Quick start

```bash
npm install
npm run dev
# open http://localhost:3000
```

## API

| Method | Route                 | Purpose                        |
|--------|-----------------------|--------------------------------|
| GET    | /api/runbooks         | List (supports ?tag=)          |
| POST   | /api/runbooks         | Create                         |
| GET    | /api/runbooks/:id     | Read                           |
| PUT    | /api/runbooks/:id     | Update                         |
| DELETE | /api/runbooks/:id     | Delete                         |
| GET    | /api/search?q=        | Full-text search               |

## Roadmap

- [ ] Postmortem entity + linking to runbooks
- [ ] Markdown rendering for runbook bodies
- [ ] Auth (single-user token, then GitHub OAuth)
- [ ] Revision history
- [ ] Docker deployment
- [ ] Tests (Jest + supertest)

## License

MIT
