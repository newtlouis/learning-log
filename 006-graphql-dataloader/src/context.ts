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

/** One query per call. This is the classic N+1 problem. */
export function createNaiveContext(db: Db): Context {
  return {
    db,
    customer: async (id) => (await db.customerById(id)) ?? null,
    linesOf: (quoteId) => db.linesByQuoteId(quoteId),
  };
}
