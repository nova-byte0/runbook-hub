# Runbook Hub

A small knowledge base for operational runbooks, with full-text search and tags. Runbooks are stored in SQLite and searched with FTS5.

## Features

- Create, edit and delete runbooks with a service, severity and tags
- Full-text search over titles, bodies and tags, with highlighted matches
- Filter the list by tag

## Stack

- Node.js 22+ and Express
- SQLite with FTS5, through Node's built-in `node:sqlite` module
- Plain HTML, CSS and JavaScript on the front end, with no build step

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The database is created in `data/runbooks.db` on first run, with one example runbook.

## API

| Method | Route               | Purpose                     |
| ------ | ------------------- | --------------------------- |
| GET    | /api/runbooks       | List runbooks, `?tag=` filters |
| POST   | /api/runbooks       | Create a runbook            |
| GET    | /api/runbooks/:id   | Get one runbook             |
| PUT    | /api/runbooks/:id   | Update a runbook            |
| DELETE | /api/runbooks/:id   | Delete a runbook            |
| GET    | /api/search?q=      | Full-text search            |

## Planned

- Postmortems linked to the runbooks they produced
- Markdown rendering for runbook bodies
- Authentication
- Revision history
- Tests with Jest and supertest

## License

MIT. See [LICENSE](LICENSE).
