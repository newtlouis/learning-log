# 005 Vue 3 quote tracker

The same screen as [003-react-quote-tracker](../003-react-quote-tracker/), written with Vue 3 and the Composition API. A form to add a quote, a list with a live search, a total. Comparing the two is the point of this project.

## Run it

```bash
npm install
npm test          # 30 tests, about one second
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
```

In development, `/api/quotes` is proxied to `http://localhost:3000`, the quotes API of project 001. Without it the page shows "Could not load the quotes.", which is the error state working as intended.

## How it is built

| File | Role |
|---|---|
| `src/quotes.js` | Pure functions: parse euros, format cents, filter, total. Same as project 003. |
| `src/api.js` | The only file that knows about HTTP. |
| `src/useQuotes.js` | A composable: `ref` state, `onMounted` loading, `add`. |
| `src/QuoteList.vue` | `v-model` search box, `computed` filtered list, `v-for`. |
| `src/QuoteForm.vue` | `reactive` form values, validation, saving state. |
| `src/App.vue` | Wires the pieces and shows loading, error or list. |

## Choices and trade-offs

- **`<script setup>`.** Less boilerplate than the Options API: top-level variables are available in the template. The Options API still works and is common in older code bases.
- **`ref` for the list, `reactive` for the form.** `ref` works for any value but needs `.value` in JavaScript. `reactive` has no `.value` but only wraps objects, and it breaks if you destructure it. Using both on purpose shows the difference.
- **A function prop `save` instead of an emitted event.** In Vue the usual way for a child to talk to its parent is `emit`. But an event returns nothing, so the form could not wait for the server or show a failure. A function prop returns a promise, so the form can wait for it. The cost is a less conventional API.
- **No optimistic update.** The list changes only after the server confirms, like in project 003.
- **The API is a prop.** Tests give a fake one, so no test touches the network.
- **Testing with Vue Test Utils.** The tests mount real components in jsdom and act like a user: `setValue`, `trigger("submit")`. A composable needs a host component in tests, because `onMounted` only works inside one.
- **No TypeScript, no router, no Pinia.** The app is too small to need them. Pinia would be the next step if several screens shared the quotes.

## What I learned

- A `computed` replaces the "derived data" I computed on each render in React. Vue tracks its dependencies itself, so there is no dependency array to write or forget.
- `v-model` on an input is a shortcut for a value binding plus an input listener. It is the biggest difference in daily code with React, where every input needs its `onChange`.
- Reactivity is based on a proxy. `quotes.value.push(created)` is enough to update the screen. In React I had to build a new array.
- Props are read-only. The child never edits the list of the parent, it only reads it.
- An `await` inside a test needs `flushPromises()` to let pending promises finish before checking the DOM.
