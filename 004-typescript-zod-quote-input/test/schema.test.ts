import { describe, expect, it } from "vitest";
import { quoteInputSchema, type Quote } from "../src/schema.js";

const valid = {
  customerEmail: "Client@Example.com",
  lines: [{ kind: "table", name: "Low table", quantity: 2, unitPriceCents: 90000, heightCm: 35 }],
  deliveryDate: "2027-03-01",
};

describe("quoteInputSchema", () => {
  it("accepts a valid quote, normalises the email and computes the total", () => {
    const result = quoteInputSchema.safeParse(valid);
    expect(result.success).toBe(true);
    const quote = result.data as Quote;
    expect(quote.customerEmail).toBe("client@example.com");
    expect(quote.deliveryDate).toBeInstanceOf(Date);
    expect(quote.discountPercent).toBe(0);
    expect(quote.totalCents).toBe(180000);
  });

  it("applies the discount to the total", () => {
    const result = quoteInputSchema.safeParse({ ...valid, discountPercent: 10 });
    expect(result.data?.totalCents).toBe(162000);
  });

  it("rejects a discount on a small subtotal", () => {
    const small = { ...valid, lines: [{ ...valid.lines[0], quantity: 1, unitPriceCents: 5000 }], discountPercent: 5 };
    const result = quoteInputSchema.safeParse(small);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["discountPercent"]);
  });

  it("uses the kind to require the right fields", () => {
    const wall = { kind: "wall", name: "Rock wall", quantity: 1, unitPriceCents: 50000, heightCm: 250 };
    const result = quoteInputSchema.safeParse({ ...valid, lines: [wall] });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["lines", 0, "widthCm"]);
  });

  it("rejects an unknown kind, a float quantity and a bad date", () => {
    expect(quoteInputSchema.safeParse({ ...valid, lines: [{ kind: "chair" }] }).success).toBe(false);
    const floaty = { ...valid.lines[0], quantity: 1.5 };
    expect(quoteInputSchema.safeParse({ ...valid, lines: [floaty] }).success).toBe(false);
    expect(quoteInputSchema.safeParse({ ...valid, deliveryDate: "not a date" }).success).toBe(false);
  });

  it("rejects an empty list of lines", () => {
    expect(quoteInputSchema.safeParse({ ...valid, lines: [] }).success).toBe(false);
  });
});
