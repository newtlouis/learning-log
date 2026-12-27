// A fake database. Each method call stands for ONE SQL query, and the call is recorded.
// Counting queries is how this project proves the N+1 problem and its fix.

export interface Customer {
  id: number;
  name: string;
}

export interface Quote {
  id: number;
  customerId: number;
  status: "draft" | "sent" | "accepted";
}

export interface Line {
  id: number;
  quoteId: number;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Data {
  customers: Customer[];
  quotes: Quote[];
  lines: Line[];
}

export class Db {
  /** One entry per "SQL query", for example "customers WHERE id IN (1,2)". */
  readonly queries: string[] = [];

  constructor(private readonly data: Data) {}

  async listQuotes(status?: string): Promise<Quote[]> {
    this.queries.push(status ? `quotes WHERE status = ${status}` : "quotes");
    return this.data.quotes.filter((q) => !status || q.status === status);
  }

  async quoteById(id: number): Promise<Quote | undefined> {
    this.queries.push(`quotes WHERE id = ${id}`);
    return this.data.quotes.find((q) => q.id === id);
  }

  async customerById(id: number): Promise<Customer | undefined> {
    this.queries.push(`customers WHERE id = ${id}`);
    return this.data.customers.find((c) => c.id === id);
  }

  /** Like SQL, the result order is NOT the order of the ids. Callers must not rely on it. */
  async customersByIds(ids: readonly number[]): Promise<Customer[]> {
    this.queries.push(`customers WHERE id IN (${ids.join(",")})`);
    return this.data.customers.filter((c) => ids.includes(c.id)).reverse();
  }

  async linesByQuoteId(quoteId: number): Promise<Line[]> {
    this.queries.push(`lines WHERE quote_id = ${quoteId}`);
    return this.data.lines.filter((l) => l.quoteId === quoteId);
  }

  async linesByQuoteIds(quoteIds: readonly number[]): Promise<Line[]> {
    this.queries.push(`lines WHERE quote_id IN (${quoteIds.join(",")})`);
    return this.data.lines.filter((l) => quoteIds.includes(l.quoteId));
  }
}
