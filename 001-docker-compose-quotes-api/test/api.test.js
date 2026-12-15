import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { createApp } from '../src/app.js';

// Starts the real HTTP server on a free port and returns its base URL.
async function start(pool) {
  const server = createApp(pool);
  await new Promise((resolve) => server.listen(0, resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

describe('health check with a broken database', () => {
  let app;
  before(async () => {
    app = await start({ query: async () => { throw new Error('connection refused'); } });
  });
  after(() => app.server.close());

  test('answers 503 instead of crashing', async () => {
    const res = await fetch(`${app.url}/health`);
    assert.equal(res.status, 503);
  });
});

// These tests need Postgres: they run in Compose (see README), and are
// skipped when DATABASE_URL is not set.
describe('quotes API against Postgres', { skip: !process.env.DATABASE_URL }, () => {
  let pool;
  let app;
  before(async () => {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    app = await start(pool);
  });
  after(async () => {
    app.server.close();
    await pool.end();
  });

  const post = (body) =>
    fetch(`${app.url}/quotes`, { method: 'POST', headers: { 'content-type': 'application/json' }, body });

  test('health is ok', async () => {
    const res = await fetch(`${app.url}/health`);
    assert.equal(res.status, 200);
  });

  test('creates a quote, then lists it', async () => {
    const res = await post(JSON.stringify({ customer: 'Mme Durand', item: 'Stone effect table', amountCents: 189000 }));
    assert.equal(res.status, 201);
    const created = await res.json();
    assert.equal(created.amountCents, 189000);
    assert.ok(Number.isInteger(created.id));

    // The database may hold other rows (manual tests): look for ours only.
    const list = await (await fetch(`${app.url}/quotes`)).json();
    assert.deepEqual(list.find((quote) => quote.id === created.id), created);
  });

  test('answers 422 with the field errors', async () => {
    const res = await post(JSON.stringify({ customer: 'Mme Durand', amountCents: -1 }));
    assert.equal(res.status, 422);
    assert.deepEqual(Object.keys((await res.json()).errors).sort(), ['amountCents', 'item']);
  });

  test('answers 400 on malformed JSON', async () => {
    const res = await post('{not json');
    assert.equal(res.status, 400);
  });

  test('answers 413 on a body that is too large', async () => {
    const res = await post(JSON.stringify({ customer: 'x'.repeat(20_000) }));
    assert.equal(res.status, 413);
  });

  test('answers 404 on an unknown route', async () => {
    const res = await fetch(`${app.url}/invoices`);
    assert.equal(res.status, 404);
  });
});
