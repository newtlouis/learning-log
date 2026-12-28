import DataLoader from "dataloader";
import type { Customer, Db, Line } from "./db.js";

/**
 * What resolvers can use. They never touch the database directly for related data:
 * they call `customer()` and `linesOf()`. How those are answered is decided here,
 * so the schema stays the same whether we batch or not.
 */
export interface Context {
  db: Db;
  customer(id: number): Promise<Customer | null>;
  linesOf(quoteId: number): Promise<Line[]>;
}

/**
 * Batched version. Build ONE per request, never one global.
 * A loader caches by key, so a global loader would serve stale data to other users.
 */
export function createBatchedContext(db: Db): Context {
  const customers = new DataLoader<number, Customer | null>(async (ids) => {
    const rows = await db.customersByIds(ids);
    const byId = new Map(rows.map((c) => [c.id, c]));
    // DataLoader needs one result per key, in the SAME order as the keys.
    return ids.map((id) => byId.get(id) ?? null);
  });

  const lines = new DataLoader<number, Line[]>(async (quoteIds) => {
    const rows = await db.linesByQuoteIds(quoteIds);
    const byQuote = new Map<number, Line[]>();
    for (const line of rows) {
      byQuote.set(line.quoteId, [...(byQuote.get(line.quoteId) ?? []), line]);
    }
    // A quote without lines still needs an answer: an empty list.
    return quoteIds.map((id) => byQuote.get(id) ?? []);
  });

  return {
    db,
    customer: (id) => customers.load(id),
    linesOf: (quoteId) => lines.load(quoteId),
  };
}

/** One query per call. This is the classic N+1 problem. */
export function createNaiveContext(db: Db): Context {
  return {
    db,
    customer: async (id) => (await db.customerById(id)) ?? null,
    linesOf: (quoteId) => db.linesByQuoteId(quoteId),
  };
}
