export type QuoteStatus = "draft" | "sent" | "accepted";

export type Quote = {
  id: number;
  customer: string;
  piece: string;
  amountEur: number;
  status: QuoteStatus;
};

export const STATUSES: QuoteStatus[] = ["draft", "sent", "accepted"];

const seed: Quote[] = [
  { id: 1, customer: "Atelier Roche", piece: "Coffee table, carved stone effect", amountEur: 2400, status: "sent" },
  { id: 2, customer: "Studio Lumen", piece: "Wall panel, 3 m", amountEur: 5200, status: "accepted" },
  { id: 3, customer: "Maison Vallée", piece: "Console table", amountEur: 1800, status: "draft" },
];

// In memory on purpose: the project is about Next.js, not about storage.
let quotes: Quote[] = structuredClone(seed);

export function resetQuotes(): void {
  quotes = structuredClone(seed);
}

export function listQuotes(status?: string): Quote[] {
  if (!status) return quotes;
  return quotes.filter((q) => q.status === status);
}

export function getQuote(id: number): Quote | undefined {
  return quotes.find((q) => q.id === id);
}

export type ValidationResult =
  | { ok: true; value: Omit<Quote, "id"> }
  | { ok: false; errors: Record<string, string> };

export function validateQuoteInput(input: unknown): ValidationResult {
  const errors: Record<string, string> = {};
  const data = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;

  if (typeof data.customer !== "string" || data.customer.trim() === "") {
    errors.customer = "customer is required";
  }
  if (typeof data.piece !== "string" || data.piece.trim() === "") {
    errors.piece = "piece is required";
  }
  if (typeof data.amountEur !== "number" || !Number.isFinite(data.amountEur) || data.amountEur <= 0) {
    errors.amountEur = "amountEur must be a positive number";
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      customer: (data.customer as string).trim(),
      piece: (data.piece as string).trim(),
      amountEur: data.amountEur as number,
      status: "draft",
    },
  };
}

export function createQuote(value: Omit<Quote, "id">): Quote {
  const quote = { ...value, id: Math.max(0, ...quotes.map((q) => q.id)) + 1 };
  quotes = [...quotes, quote];
  return quote;
}
