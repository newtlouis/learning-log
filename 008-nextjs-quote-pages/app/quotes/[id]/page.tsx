import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuote } from "@/lib/quotes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const quote = getQuote(Number((await params).id));
  return { title: quote ? `Quote ${quote.id}, ${quote.customer}` : "Quote not found" };
}

export default async function QuotePage({ params }: Props) {
  const quote = getQuote(Number((await params).id));
  if (!quote) notFound();

  return (
    <main>
      <h1>
        Quote {quote.id}: {quote.customer}
      </h1>
      <p>{quote.piece}</p>
      <p>
        {quote.amountEur} EUR ({quote.status})
      </p>
      <Link href="/quotes">Back to the list</Link>
    </main>
  );
}
