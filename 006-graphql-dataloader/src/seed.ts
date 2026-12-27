import type { Data } from "./db.js";

// Four quotes for only two customers: customers repeat, which shows deduplication.
export const seed = (): Data => ({
  customers: [
    { id: 1, name: "Atelier Nord" },
    { id: 2, name: "Hotel du Lac" },
  ],
  quotes: [
    { id: 10, customerId: 1, status: "draft" },
    { id: 11, customerId: 2, status: "sent" },
    { id: 12, customerId: 1, status: "accepted" },
    { id: 13, customerId: 2, status: "draft" },
  ],
  lines: [
    { id: 100, quoteId: 10, name: "Low table", quantity: 2, unitPriceCents: 90000 },
    { id: 101, quoteId: 10, name: "Wall panel", quantity: 1, unitPriceCents: 45000 },
    { id: 102, quoteId: 11, name: "Console", quantity: 1, unitPriceCents: 120000 },
    { id: 103, quoteId: 12, name: "Low table", quantity: 1, unitPriceCents: 90000 },
    { id: 104, quoteId: 13, name: "Wall panel", quantity: 3, unitPriceCents: 45000 },
  ],
});
