import { useState } from "react";
import { filterQuotes, formatCents, totalCents } from "./quotes.js";

export default function QuoteList({ quotes }) {
  // Local UI state: the text typed in the search box.
  const [search, setSearch] = useState("");

  // Derived data: computed on each render, never stored in state.
  const visible = filterQuotes(quotes, search);

  return (
    <section aria-labelledby="list-title">
      <h2 id="list-title">Quotes</h2>
      <label>
        Search
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>

      {visible.length === 0 ? (
        <p>No quote found.</p>
      ) : (
        <ul>
          {visible.map((q) => (
            <li key={q.id}>
              <strong>{q.customer}</strong>: {q.item} <span>{formatCents(q.amountCents)}</span>
            </li>
          ))}
        </ul>
      )}

      <p>
        {visible.length} quote(s), total <output>{formatCents(totalCents(visible))}</output>
      </p>
    </section>
  );
}
