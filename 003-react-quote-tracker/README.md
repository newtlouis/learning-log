# 003 · React: a quote tracker

A small single-page app to follow furniture quotes: a list with live search and a total, and a form
that adds a quote. It talks to the quotes API of project 001. The point is to practise React
basics (state, controlled inputs, effects, a custom hook) and to test components the way a user
uses them.

## Run it

Only Node 20 or later is needed.

```sh
npm install
npm test            # 24 tests, no server needed
npm run build       # production bundle in dist/
```

To see it in the browser, start the API of project 001 (`docker compose up --build --wait` in
`../001-docker-compose-quotes-api`), then:

```sh
npm run dev         # http://localhost:5173, "/api" is proxied to localhost:3000
```

## How it is built

```
src/quotes.js       pure functions: money parsing and display, filter, total
src/QuoteList.jsx   search box (state) + filtered list (derived data) + total
src/QuoteForm.jsx   controlled inputs, validation, saving and error states
src/api.js          the only file that calls fetch
src/useQuotes.js    custom hook: load on mount, add after the server confirms
src/App.jsx         wires the hook, the form and the list; takes the API as a prop
test/               Vitest + Testing Library, one file per module
```

## Choices and trade-offs

- **Money is integer cents everywhere.** The form converts "950,50" to `95050` once, and only the
  display converts back. No floating point arithmetic on amounts.
- **The API client is a prop, not an import.** `App` receives `api`, with `httpApi` as default.
  Tests pass a fake object, so they are fast and never touch the network. The alternative is to
  mock `fetch` or use a request interception library, which is closer to reality but heavier.
- **The filtered list is derived, not stored.** Keeping both `quotes` and `visibleQuotes` in state
  would let them get out of sync. It is computed during render instead; it is cheap at this size.
- **No optimistic update.** A new quote appears only after the server answers. It is slower to
  feel, but there is no rollback code to write and test.
- **No UI library, no router, no state library.** With two components and one hook, they would
  only hide what React does.
- **Tests query by role and label, not by CSS class.** If a test cannot find a field by its label,
  a screen reader cannot either.

## What I learned

- A component re-runs on each state change; state is the only thing that survives.
- `useEffect` with a `cancelled` flag avoids setting state after the component is gone.
- `user-event` types key by key, so tests exercise the real input path, not a shortcut.
- Components rendered by a test must be unmounted afterwards. `test/setup.js` calls `cleanup`
  explicitly, so it works even if the `globals` option is turned off.
- Not done: pagination, editing, deleting, loading states per action, end-to-end tests.
