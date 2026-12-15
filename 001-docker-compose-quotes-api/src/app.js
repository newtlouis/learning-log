import http from 'node:http';
import { validateQuote } from './quotes.js';

const MAX_BODY_BYTES = 10_000;

const SELECT_COLUMNS =
  'id, customer, item, amount_cents AS "amountCents", created_at AS "createdAt"';

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY_BYTES) {
      throw new RangeError('body too large');
    }
  }
  return JSON.parse(raw); // throws SyntaxError on bad JSON
}

// The pool is passed in, so tests can give a real one or a fake one.
export function createApp(pool) {
  return http.createServer(async (req, res) => {
    const route = `${req.method} ${req.url}`;
    try {
      if (route === 'GET /health') {
        try {
          await pool.query('SELECT 1');
          return send(res, 200, { status: 'ok' });
        } catch {
          return send(res, 503, { status: 'database unavailable' });
        }
      }

      if (route === 'GET /quotes') {
        const { rows } = await pool.query(`SELECT ${SELECT_COLUMNS} FROM quotes ORDER BY id`);
        return send(res, 200, rows);
      }

      if (route === 'POST /quotes') {
        const { quote, errors } = validateQuote(await readJson(req));
        if (errors) {
          return send(res, 422, { errors });
        }
        const { rows } = await pool.query(
          `INSERT INTO quotes (customer, item, amount_cents) VALUES ($1, $2, $3)
           RETURNING ${SELECT_COLUMNS}`,
          [quote.customer, quote.item, quote.amountCents],
        );
        return send(res, 201, rows[0]);
      }

      return send(res, 404, { error: 'not found' });
    } catch (error) {
      if (error instanceof SyntaxError) return send(res, 400, { error: 'invalid JSON' });
      if (error instanceof RangeError) return send(res, 413, { error: 'body too large' });
      console.error(error);
      return send(res, 500, { error: 'internal error' });
    }
  });
}
