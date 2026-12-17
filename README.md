# Simple File Management System (Notes App)

A small full-stack web app for managing text notes. Users can create, view, search, sort, edit and delete notes, with a confirmation prompt before anything is deleted.

**Live demo:** [https://simple-file-management-system-lpqk.onrender.com](https://simple-file-management-system-lpqk.onrender.com)

Note: the free hosting plan resets the database when the service restarts, and the first load can take about a minute.

![Main view](docs/screenshot-main.png)
![Delete confirmation](docs/screenshot-delete-dialog.png)

## Features

- Create a note with a title and content
- View all notes in a responsive card grid
- Edit an existing note (the form switches to edit mode)
- Delete a note, with a confirmation dialog (also closes with Esc)
- Live search by title or content
- Sort by recently updated, oldest first, or title A to Z
- Light and dark theme with a toggle, remembered between visits
- Pop-up messages after adding, updating or deleting a note
- Character counters and input validation on both the client and the server
- Loading, empty and error states
- Purple glass-style design with animated cards, hover effects and a mobile-friendly layout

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

Requires Node.js 22.13 or newer (the built-in SQLite module is used). Node prints a warning that SQLite is experimental. This is expected.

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
  src/App.vue                      page, state, sorting, theme and API calls
  src/api.js                       fetch wrapper (async/await)
  src/style.css                    theme colours, layout and animations
  src/components/NoteForm.vue      create and edit form
  src/components/NoteCard.vue      one note
  src/components/ConfirmDialog.vue delete confirmation
```

## Deployment

The app is one Node service, deployed on Render from this GitHub repo with:

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variable: `NODE_VERSION=22`

## Known limitations

- The free Render plan has no permanent disk, so the SQLite file is wiped whenever the service restarts or redeploys. Notes added on the live demo will not last. Running locally or with Docker keeps notes in `data/notes.db` (or the Docker volume).
- To keep data on a hosted service, I would either attach a persistent disk (paid) or move to a hosted database such as Postgres. The data access is in `server/db.js` and `server/app.js`, so that change is contained in the backend.
- `node:sqlite` is marked experimental in Node, which is why a warning appears at startup.

## Development Process

I used Claude to help me build this project. I did not write every line by hand, so I want to be honest about how I used it. These are three examples of what I asked, what I got, and what I did with it.

### Example 1: Building the first version

**Prompt:** I pasted the whole task brief into Claude and asked it to help me build the app.

**What it gave me:** An Express API with SQLite and input checks, a Vue frontend with a form, note cards, search and a delete pop-up, some API tests, a Dockerfile and a first README.

**What I did with it:** I ran `npm test` and all 5 tests passed. Then I opened the app and tried everything myself, including saving a note with an empty title. I noticed the form still showed the old text after I added a note, so it was easy to create a duplicate by mistake. I sent Claude a screenshot and it agreed this was a bug.

**What changed and why:** The form now clears after a note is saved. If saving fails, it keeps what I typed so I do not lose it. I tested adding, editing and a failed save again to make sure it worked.

### Example 2: Fixing an install error on my laptop

**Prompt:** I pasted the full `npm install` error from my terminal and told Claude it appeared after I opened the project folder.

**What it gave me:** Claude explained that the database package it first used, `better-sqlite3`, had no ready-made version for Node 24 on Windows. npm tried to build it, and that needs Python and C++ tools I do not have. It switched the project to Node's built-in `node:sqlite` and updated the database file, `package.json`, the Dockerfile and this README.

**What I did with it:** I deleted the old folder, used the new version, then ran `npm install`, `npm test` and `npm start`. I also checked that my notes were still there after restarting the server.

**Why I accepted it:** Asking everyone who clones the repo to install C++ tools for a small notes app is not a good setup. The trade-off is that `node:sqlite` is experimental and needs Node 22.13 or newer, so I wrote that down above.

### Example 3: Making the design better

**Prompt:** I told Claude the site looked too plain, that I wanted to keep purple, and that I was open to suggestions.

**What it gave me:** A purple redesign with a soft moving background, a different accent colour on each note, a light and dark theme button, pop-up messages, a sort menu, character counters and an empty state.

**What I did with it:** I tried the theme button, sorting, search, add, edit and delete on localhost. I also made the browser window narrow to check the layout on a small screen, then deployed it to Render.

**Why I accepted it:** The brief says a simple UI is fine, so my first priority was that the notes features kept working. I was happy with the new look because it only changed the CSS and Vue files and did not need any extra libraries.