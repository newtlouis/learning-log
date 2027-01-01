# 008 Next.js quote pages

Server-rendered pages and a JSON API for quotes, in one Next.js (App Router) project.

- `/quotes` lists quotes. The filter is a URL parameter: `/quotes?status=sent`.
- `/quotes/2` shows one quote, and answers 404 for an unknown id.
- `GET /api/quotes` and `POST /api/quotes` are route handlers with input validation.

## Run it

```bash
npm install
npm test          # 9 tests
npm run build     # type checks and builds every route
npm run dev       # http://localhost:3000
```

No Docker needed. Data is kept in memory, so it resets when the server restarts.

## How it is built

| File | Role |
|---|---|
| `lib/quotes.ts` | Types, in-memory store, validation. No Next.js import, so it is easy to test |
| `app/api/quotes/route.ts` | Route handler: `GET` and `POST`, plain `Request` in and `Response` out |
| `app/quotes/page.tsx` | Server component. Reads `searchParams` and renders the list on the server |
| `app/quotes/[id]/page.tsx` | Dynamic route with `notFound()` and `generateMetadata` |
| `app/layout.tsx` | Root layout shared by all pages |

## Choices and trade-offs

- **Server components by default.** The pages need no browser JavaScript: they read data and return HTML.
  I added no `"use client"` file because nothing here needs state or events. The cost is that any
  interactive part (a form with live feedback) would need a client component.
- **Filter in the URL, not in state.** A filtered list can be bookmarked and shared, and the server
  does the filtering. The cost is one request per filter change.
- **`force-dynamic`.** The data changes at runtime, so pages are rendered on each request. Without it,
  Next.js could prerender them at build time and show stale data.
- **Tests without a server.** A route handler is a function, so the tests call `GET` and `POST` with a
  `Request`. An async server component is also a function: I `await` it and render the result with
  `renderToStaticMarkup`. This is fast, but it does not test routing, layouts or `notFound()`. An
  end-to-end test (Playwright) would cover those.
- **Manual validation.** `validateQuoteInput` is about 20 lines. Project 004 shows the same job with
  Zod, which is better once the schema grows.

## What I learned

- In Next.js 15 and later, `params` and `searchParams` are promises: a page must `await` them.
- A page, a route handler and a layout are just files in folders. The folder tree is the routing table.
- Server components can be tested as plain async functions, but that is not a full test of the page.
- `next build` also type checks, so it catches errors the test runner does not (it found a missing
  `@types/react-dom`).
- Closest thing in Symfony: a controller plus a Twig template, collapsed into one file, with the
  route taken from the file path instead of an attribute.

## Not done

- Creating a quote from a page (a Server Action with a form).
- Persistence: the store is a module variable, so with several server instances each has its own data.
- An end-to-end test that starts the server. I only checked the build and the function-level tests.
