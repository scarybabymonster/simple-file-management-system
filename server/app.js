const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const db = require('./db');

const TITLE_MAX = 120;
const CONTENT_MAX = 10000;

// Validate and clean the body of a create or update request.
// Returns { error } or { title, content }.
function parseNote(body) {
  if (!body || typeof body !== 'object') return { error: 'Request body must be JSON.' };
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  if (!title) return { error: 'Title is required.' };
  if (title.length > TITLE_MAX) return { error: `Title must be at most ${TITLE_MAX} characters.` };
  if (content.length > CONTENT_MAX) return { error: `Content must be at most ${CONTENT_MAX} characters.` };
  return { title, content };
}

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  const listNotes = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC');
  const getNote = db.prepare('SELECT * FROM notes WHERE id = ?');
  const insertNote = db.prepare('INSERT INTO notes (title, content) VALUES (?, ?)');
  const updateNote = db.prepare(
    "UPDATE notes SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?"
  );
  const deleteNote = db.prepare('DELETE FROM notes WHERE id = ?');

  const parseId = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({ error: 'Invalid note id.' });
      return null;
    }
    return id;
  };

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  // Read all
  app.get('/api/notes', (_req, res) => res.json(listNotes.all()));

  // Read one
  app.get('/api/notes/:id', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const note = getNote.get(id);
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    res.json(note);
  });

  // Create
  app.post('/api/notes', (req, res) => {
    const parsed = parseNote(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    const { lastInsertRowid } = insertNote.run(parsed.title, parsed.content);
    res.status(201).json(getNote.get(lastInsertRowid));
  });

  // Update
  app.put('/api/notes/:id', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    if (!getNote.get(id)) return res.status(404).json({ error: 'Note not found.' });
    const parsed = parseNote(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    updateNote.run(parsed.title, parsed.content, id);
    res.json(getNote.get(id));
  });

  // Delete
  app.delete('/api/notes/:id', (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const { changes } = deleteNote.run(id);
    if (!changes) return res.status(404).json({ error: 'Note not found.' });
    res.status(204).end();
  });

  // Unknown API routes return JSON instead of the frontend page.
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

  // Serve the built Vue app in production.
  const dist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  // Malformed JSON and any other unexpected error.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}

module.exports = { createApp };
