# 001 · Docker Compose: a quotes API and its Postgres

A small HTTP API that stores furniture quotes in PostgreSQL, packaged with a multi-stage Docker
image and run with Docker Compose. The point is the container setup, not the API: health checks,
startup order, graceful shutdown, tests that run against a real database.

## Run it

Only Docker is needed.

```sh
docker compose up --build --wait        # starts db + api, returns when both are healthy
curl localhost:3000/health
curl -X POST localhost:3000/quotes -H 'content-type: application/json' \
  -d '{"customer":"Mme Durand","item":"Stone effect coffee table","amountCents":189000}'
curl localhost:3000/quotes
docker compose down -v                  # stop and delete the database volume
```

Run the tests (12 tests, unit and against Postgres):

```sh
docker compose run --rm --build tests
```

## The API

| Route | Answer |
|---|---|
| `GET /health` | `200` if the database answers, `503` otherwise |
| `GET /quotes` | every quote, oldest first |
| `POST /quotes` | `201` with the quote, `422` with field errors, `400` on bad JSON, `413` over 10 kB |

Amounts are integers in cents, never floats.

## How it is built

```
Dockerfile      base -> test (all deps + tests)
                     -> runtime (production deps, src only, user "node")
compose.yaml    db (postgres:17-alpine, pg_isready check)
                api (runtime stage, waits for a healthy db, checks its own /health)
                tests (test stage, "test" profile, not started by "up")
db/init.sql     the table, created on the first start of an empty volume
src/            app.js (routes), quotes.js (validation), server.js (pool, signals)
test/           node:test, no test framework to install
```

## Choices and trade-offs

- **`depends_on` with `condition: service_healthy`.** A plain `depends_on` only waits for the db
  container to start, and Postgres needs a few more seconds before it accepts connections. The
  health check asks Postgres itself with `pg_isready`.
- **Manifests copied before the code.** `COPY package*.json` then `npm ci`, then `COPY src`: when
  only the code changes, the dependency layer comes from the cache.
- **Multi-stage build.** The runtime image has no tests and no dev dependencies, and it does not
  run as root. Here the size gain is close to zero (237 MB against 238 MB for the test image):
  almost all of it is the `node:22-alpine` base, and this project has one small dependency. The
  pattern pays off when there is a build step (TypeScript, a bundler) or heavy dev tools.
- **Exec form `CMD ["node", "src/server.js"]`.** Node is PID 1 and receives `SIGTERM` from
  `docker compose stop`. When a shell is PID 1 instead, it does not pass the signal on, and Docker
  kills the app with `SIGKILL` after 10 seconds. Measured on this image:
  `sh -c "node src/server.js; echo stopped"` takes 10.2 s to stop, the exec form 0.2 s.
  Alpine's shell hides the problem in simple cases: it replaces itself with the last command, so
  `CMD node src/server.js` happens to work. The exec form does not depend on that.
- **No framework, no ORM.** `node:http` and `pg` keep every line visible. A real service would use
  a framework for routing and a migration tool instead of `docker-entrypoint-initdb.d`, which only
  runs when the volume is empty: changing `init.sql` later needs `docker compose down -v`.
- **Tests on the real database.** The validation is unit tested; the routes are tested over HTTP
  against Postgres in Compose. The tests do not empty the table: they look for their own rows, so
  they can run while you play with the API.
- **Credentials in `compose.yaml`.** They are local development values. A deployed service would
  read them from secrets, not from a committed file.

## What I learned

- "Container started" and "service ready" are two different things. `depends_on` alone gives the
  first; a health check gives the second.
- Stopping the database crashed the whole API at first. When Postgres closes idle connections,
  the `pg` pool emits an `error` event, and in Node an `error` event with no listener ends the
  process. The fix is one listener (`pool.on('error', ...)`), plus a connection timeout so
  `/health` answers `503` quickly instead of hanging. The commit "Survive a database restart" has
  the details. I only found it because I stopped the db on purpose: worth doing on every project.
- `restart: unless-stopped` is a safety net, not a fix: it would have hidden the crash above.
- The official images have no `curl`. A health check can use what the image already has, here
  Node's own `fetch`.
