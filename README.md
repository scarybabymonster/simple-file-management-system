# Simple File Management System (Notes App)

A small full-stack web app for managing text notes. Users can create, view, search, edit and delete notes, with a confirmation prompt before anything is deleted.

**Live demo:** [https://simple-file-management-system-lpqk.onrender.com](https://simple-file-management-system-lpqk.onrender.com)
Note: the free hosting plan resets the database when the service restarts, and the first load can take about a minute.

![Main view](docs/screenshot-main.png)
![Delete confirmation](docs/screenshot-delete-dialog.png)

## Features

- Create a note with a title and content
- View all notes in a responsive card grid, newest changes first
- Edit an existing note (the form switches to edit mode)
- Delete a note, with a confirmation dialog (also closes with Esc)
- Live search by title or content
- Input validation on both the client and the server
- Loading, empty and error states
- Animated card transitions, hover effects and a mobile-friendly layout

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Vue 3 (Composition API, `<script setup>`), Vite, plain CSS |
| Backend | Node.js and Express (REST API) |
| Database | SQLite through Node's built-in `node:sqlite` module (no native packages to install) |
| Tests | Node's built-in test runner |
| Packaging | Dockerfile and docker-compose |

The frontend uses modern JavaScript throughout (ES modules, `async`/`await`, destructuring, template literals, optional chaining). In production, Express serves the built Vue app and the API from one process, so there is a single thing to deploy.

## Run locally

Requires Node.js 22.13 or newer (the built-in SQLite module is used).

```bash
npm install
npm run build        # installs the client and builds the Vue app
npm start            # http://localhost:3000
```

For development with hot reload, run these in two terminals:

```bash
npm run dev:server   # API on http://localhost:3000
npm run dev:client   # Vue dev server on http://localhost:5173 (proxies /api)
```

The SQLite file is created automatically at `data/notes.db`. Set `DB_PATH` to change the location and `PORT` to change the port.

## Run the tests

```bash
npm test
```

The tests start the API against an in-memory database and cover create, read, update, delete, validation errors, missing notes, bad ids and malformed JSON.

## Run with Docker

```bash
docker compose up --build
# open http://localhost:3000
```

Notes are kept in a Docker volume, so they survive restarts.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | List all notes |
| GET | `/api/notes/:id` | Get one note |
| POST | `/api/notes` | Create a note. Body: `{ "title": "...", "content": "..." }` |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note (204 on success) |
| GET | `/api/health` | Health check |

Rules: `title` is required and at most 120 characters, `content` is optional and at most 10,000 characters. Errors return JSON like `{ "error": "Title is required." }` with status 400, 404 or 500.

## Project structure

```
server/
  index.js        starts the server
  app.js          Express app and routes
  db.js           SQLite connection and schema
  api.test.js     API tests
client/
  src/App.vue                      page, state and API calls
  src/api.js                       fetch wrapper (async/await)
  src/components/NoteForm.vue      create and edit form
  src/components/NoteCard.vue      one note
  src/components/ConfirmDialog.vue delete confirmation
```

## Deployment

The app is one Node service. On Railway or Render, create a new service from this GitHub repo and set:

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Optional: add a persistent volume mounted at `/app/data` (or set `DB_PATH` to a path on the volume). Without a volume, notes reset whenever the service redeploys.

## Development Process

I used AI tools (Claude) to help build this project. Below are examples of how I used it and what I did with the output.

> TODO before submitting: replace each block below with your own real prompt and what you actually changed. Keep it honest. Delete this note.

### Example 1: Project structure and API

- **Prompt:** [paste the exact prompt you gave, e.g. "Build a notes app with Vue 3, Express and SQLite with full CRUD, as described in this task..."]
- **AI output:** [one or two sentences on what it generated, e.g. an Express API with SQLite, validation and a Vue frontend]
- **How I verified it:** [e.g. read through every route, ran `npm test`, tested create/edit/delete in the browser, checked what happens with an empty title]
- **What I changed and why:** [e.g. changed the title limit, added X, removed Y, because ...]

### Example 2: UI design

- **Prompt:** [your prompt about the look, e.g. a modern card layout with animations]
- **AI output:** [what it gave you]
- **How I verified or modified it:** [e.g. tested on a phone width, changed colours, simplified a part]
- **Why:** [your reasoning]

### Example 3: [Another place you used AI, e.g. Dockerfile or debugging]

- **Prompt:** [...]
- **AI output:** [...]
- **How I verified or modified it:** [...]
- **Why:** [...]
