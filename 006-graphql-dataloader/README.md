# 006 GraphQL and DataLoader

A small GraphQL schema for quotes, customers and quote lines. It shows the N+1 problem
with a query counter, then fixes it with DataLoader.

## Run it

```bash
npm install
npm test          # 9 tests
npm run typecheck
npm run demo      # prints the queries of both versions
```

Needs Node.js 22 or newer. No database and no server: the "database" is an in-memory fake
where each method call counts as one SQL query.

## What the demo shows

The same GraphQL query, `{ quotes { id customer { name } lines { name } } }`, on 4 quotes:

| Version | Queries |
|---|---|
| Naive resolvers | 9 (1 list, then 1 customer and 1 set of lines per quote) |
| With DataLoader | 3 (quotes, customers `IN (1,2)`, lines `IN (10,11,12,13)`) |

With 400 quotes the naive version would run 801 queries. The batched one still runs 3.

## How it works

- `src/schema.ts`: the schema. Resolvers never read the database for related data. They call
  `ctx.customer(id)` and `ctx.linesOf(quoteId)`.
- `src/context.ts`: two implementations of that context. The naive one runs one query per call.
  The batched one wraps each call in a `DataLoader`, which collects all keys asked during the
  same tick and runs a single query for them.
- `src/db.ts`: the fake database. It records every query, and returns customers in reverse
  order on purpose, like SQL, which gives no order guarantee for `IN (...)`.

## Choices and trade-offs

- **The schema does not change** between the two versions. Only the context does. This is why
  the fix is cheap to add late.
- **One context (so one set of loaders) per request.** A loader caches by key. A global loader
  would keep old data and could show one user's data to another.
- **The batch function must return one result per key, in the key order.** The code builds a
  `Map` by id and then maps over the keys. A missing customer becomes `null`, and a quote with
  no lines becomes `[]`.
- **The cache also removes duplicates inside one request.** `lines` and `totalCents` both need
  the lines of a quote, and they cause a single query.
- **Tests count queries instead of timing them.** The count is exact and does not depend on the
  machine.
- The fake database keeps the project small. A real one would use `WHERE id = ANY($1)`.
  The batching logic would stay the same.

## What I learned

- The N+1 problem comes from the shape of GraphQL: each field is resolved on its own, so a
  list of N items triggers N calls. It is invisible in the schema and only shows in the queries.
- DataLoader batches by waiting for the end of the current tick of the event loop. Calls made
  in the same tick share one query.
- The easy bug is the order of results. If the batch function returns rows in database order
  instead of key order, customers are silently mixed up. One test covers exactly this.
- Mutations and pagination are not covered here.
