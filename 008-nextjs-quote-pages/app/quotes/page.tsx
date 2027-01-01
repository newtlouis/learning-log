import Link from "next/link";
import { STATUSES, listQuotes } from "@/lib/quotes";

// The data changes at runtime, so render on each request.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ status?: string }> };

export default async function QuotesPage({ searchParams }: Props) {
  const { status } = await searchParams;
  const quotes = listQuotes(status);

  return (
    <main>
      <h1>Quotes</h1>
      <nav>
        <Link href="/quotes">all</Link>
        {STATUSES.map((s) => (
          <span key={s}>
            {" | "}
            <Link href={`/quotes?status=${s}`}>{s}</Link>
          </span>
        ))}
      </nav>
      <ul>
        {quotes.map((q) => (
          <li key={q.id}>
            <Link href={`/quotes/${q.id}`}>{q.customer}</Link> : {q.amountEur} EUR ({q.status})
          </li>
        ))}
      </ul>
      {quotes.length === 0 && <p>No quote for this filter.</p>}
    </main>
  );
}
