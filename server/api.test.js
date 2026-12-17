// Run with: npm test
process.env.DB_PATH = ':memory:';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./app');

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = createApp().listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => server.close());

const call = (method, path, body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test('creates, reads, updates and deletes a note', async () => {
  let res = await call('POST', '/api/notes', { title: '  Groceries ', content: 'milk' });
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.title, 'Groceries'); // trimmed
  assert.equal(created.content, 'milk');

  res = await call('GET', '/api/notes');
  const list = await res.json();
  assert.equal(list.length, 1);

  res = await call('PUT', `/api/notes/${created.id}`, { title: 'Shopping', content: 'milk, eggs' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).title, 'Shopping');

  res = await call('GET', `/api/notes/${created.id}`);
  assert.equal((await res.json()).content, 'milk, eggs');

  res = await call('DELETE', `/api/notes/${created.id}`);
  assert.equal(res.status, 204);

  res = await call('GET', `/api/notes/${created.id}`);
  assert.equal(res.status, 404);
});

test('rejects an empty or whitespace title', async () => {
  const res = await call('POST', '/api/notes', { title: '   ', content: 'x' });
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Title is required/);
});

test('rejects an over-long title', async () => {
  const res = await call('POST', '/api/notes', { title: 'a'.repeat(121), content: '' });
  assert.equal(res.status, 400);
});

test('returns 404 when updating or deleting a missing note', async () => {
  assert.equal((await call('PUT', '/api/notes/9999', { title: 'x', content: '' })).status, 404);
  assert.equal((await call('DELETE', '/api/notes/9999')).status, 404);
});

test('returns 400 for a bad id and for malformed JSON', async () => {
  assert.equal((await call('GET', '/api/notes/abc')).status, 400);
  const res = await fetch(base + '/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(res.status, 400);
});
