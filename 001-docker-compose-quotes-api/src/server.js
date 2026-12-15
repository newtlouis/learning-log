import pg from 'pg';
import { createApp } from './app.js';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // Without a timeout, a request waits forever when the database is unreachable.
  connectionTimeoutMillis: 2_000,
});

// When Postgres closes an idle connection (restart, failover), the pool emits
// 'error'. With no listener, Node treats it as fatal and the whole API exits.
// The pool drops the broken client by itself: logging is enough.
pool.on('error', (error) => console.error('idle database client error:', error.message));

const port = Number(process.env.PORT ?? 3000);
const server = createApp(pool);

server.listen(port, () => console.log(`quotes-api listening on ${port}`));

// `docker compose stop` sends SIGTERM to PID 1, then SIGKILL after 10 seconds.
// Finish the requests in flight and close the database pool before leaving.
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
});
