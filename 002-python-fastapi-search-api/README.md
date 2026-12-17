# Furniture search API

A small FastAPI service that stores furniture products and searches them with PostgreSQL
full-text search, using async SQLAlchemy.

## Run it

```sh
docker compose up --build --wait
```

Add a product, then search for it:

```sh
curl -X POST localhost:8002/products -H 'Content-Type: application/json' \
  -d '{"name":"Oak coffee table","description":"Sculpted rock edge","price_cents":89000}'
curl 'localhost:8002/products/search?q=tables'
```

The interactive documentation, generated from the types, is at http://localhost:8002/docs.

Stop and delete the data with `docker compose down -v`.

## Test it

```sh
docker compose run --build --rm tests
docker compose --profile test down
```

The tests run the real application against a real Postgres kept in memory, separate from
the one used by the API.

## Choices and trade-offs

- **Postgres full-text search, no search engine.** One less service to run and keep in
  sync. It handles word forms and ranking, but not typos (that needs `pg_trgm` or a
  dedicated engine such as OpenSearch).
- **A generated `tsvector` column with a GIN index.** The database keeps it up to date.
  The price is extra disk space, and English is fixed in the schema.
- **`websearch_to_tsquery`.** It accepts anything a user types, including `-word` and
  quoted phrases, without syntax errors.
- **Offset pagination.** Simple, and fine for the first pages. It gets slower as the offset
  grows, and the count is a second query.
- **Async from end to end.** The server can serve other requests while one waits for the
  database. It only helps if nothing in the path blocks, and it makes lazy loading in the
  ORM an error.
- **A plain SQL file for the schema.** A project that changes its schema would use Alembic
  migrations instead.

## What I learned

- FastAPI reads the type hints to validate requests and to write the API documentation.
- A Pydantic model for input and another for output keeps the database shape out of the API.
- `ts_rank` loses the relevance order as soon as a query excludes a word: every match
  gets the same tiny score. A test caught it, and `ts_rank_cd` fixes it.
