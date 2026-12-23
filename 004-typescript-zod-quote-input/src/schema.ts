import { z } from "zod";
import { applyDiscount } from "./money.js";

// One schema per kind of line. The "kind" field tells Zod which one to use.
const tableLine = z.object({
  kind: z.literal("table"),
  name: z.string().trim().min(1),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().positive(),
  heightCm: z.number().int().positive(),
});

const wallLine = z.object({
  kind: z.literal("wall"),
  name: z.string().trim().min(1),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().positive(),
  widthCm: z.number().int().positive(),
  heightCm: z.number().int().positive(),
});

const line = z.discriminatedUnion("kind", [tableLine, wallLine]);

export const quoteInputSchema = z
  .object({
    customerEmail: z.email().transform((email) => email.toLowerCase()),
    lines: z.array(line).min(1).max(50),
    discountPercent: z.number().min(0).max(30).default(0),
    // The client sends an ISO string, the server works with a Date.
    deliveryDate: z.coerce.date(),
  })
  // Rules that involve several fields go in a refinement.
  .refine(
    (quote) =>
      quote.discountPercent === 0 ||
      quote.lines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0) >= 100000,
    { path: ["discountPercent"], message: "A discount needs a subtotal of at least 1000 euros" },
  )
  // The output type is not the input type: here we add a computed total.
  .transform((quote) => {
    const subtotalCents = quote.lines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0);
    return { ...quote, totalCents: applyDiscount(subtotalCents, quote.discountPercent) };
  });

// Two different types come from one schema.
export type QuoteInput = z.input<typeof quoteInputSchema>;
export type Quote = z.output<typeof quoteInputSchema>;
