# 004 TypeScript and Zod: typed quote input

A tiny HTTP endpoint, `POST /quotes`, that checks its input with Zod. One schema gives both the
runtime check and the TypeScript types, so the two cannot drift apart.

## Run it

```bash
npm install
npm test            # 14 tests (Vitest)
npm run typecheck   # tsc --noEmit
npm start           # http://localhost:3000
```

Try it:

```bash
curl -s -X POST localhost:3000/quotes -H 'content-type: application/json' -d '{
  "customerEmail": "Client@Example.com",
  "lines": [{"kind":"table","name":"Low table","quantity":2,"unitPriceCents":90000,"heightCm":35}],
  "discountPercent": 10,
  "deliveryDate": "2027-03-01"
}'
# {"customerEmail":"client@example.com","totalCents":162000}
```

A bad body returns `422` with a list like `{"field":"lines.0.widthCm","message":"..."}`.

## What is inside

| File | Role |
|---|---|
| `src/schema.ts` | The Zod schema: discriminated union of lines, cross field rule, transform, inferred types |
| `src/errors.ts` | Turns Zod issues into flat `{field, message}` errors for API clients |
| `src/server.ts` | Plain `node:http` endpoint: size limit, JSON parse, `safeParse`, 201 or 422 |
| `src/money.ts` | Integer cents helpers |

## Choices and trade-offs

- **Types are inferred from the schema** (`z.input` and `z.output`). I never write the type by hand.
  The cost: the input type and the output type differ (email lower-cased, `Date` instead of string,
  `totalCents` added), so I export both.
- **`safeParse` instead of `parse`**: bad user input is normal, not exceptional, so I avoid
  try/catch and use a result object.
- **Money in integer cents**, and `z.number().int()`, to avoid floating point errors.
- **Plain `node:http`** to keep the focus on validation. A real service would use a framework.
- **Validation is not authorization or business logic.** The schema checks the shape and simple
  rules. Anything that needs the database (does the customer exist?) stays in the service layer.
- **Zod runs at the edge only.** Inside the app, values are already typed and trusted.

## What I learned

- TypeScript types disappear at runtime. A JSON body is `unknown` until something checks it.
- `z.discriminatedUnion` gives precise errors (`lines.0.widthCm`) instead of "no union member matched".
- `.refine` is for rules over several fields, `.transform` changes the output type.
- Testing the HTTP layer with port `0` and `fetch` is fast and needs no extra library.
