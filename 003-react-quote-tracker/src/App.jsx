import { httpApi } from "./api.js";
import QuoteForm from "./QuoteForm.jsx";
import QuoteList from "./QuoteList.jsx";
import { useQuotes } from "./useQuotes.js";

export default function App({ api = httpApi }) {
  const { quotes, status, add } = useQuotes(api);

  return (
    <main>
      <h1>Quote tracker</h1>
      <QuoteForm onSubmit={add} />
      {status === "loading" && <p>Loading...</p>}
      {status === "error" && <p role="alert">Could not load the quotes.</p>}
      {status === "ready" && <QuoteList quotes={quotes} />}
    </main>
  );
}
