import { describe, expect, it } from "vitest";
import { toFieldErrors } from "../src/errors.js";
import { quoteInputSchema } from "../src/schema.js";

describe("toFieldErrors", () => {
  it("flattens issues to dotted field paths", () => {
    const result = quoteInputSchema.safeParse({
      customerEmail: "nope",
      lines: [{ kind: "wall", name: "Wall", quantity: 1, unitPriceCents: 100, heightCm: 200 }],
      deliveryDate: "2027-03-01",
    });
    const errors = toFieldErrors(result.error!);
    const fields = errors.map((e) => e.field);
    expect(fields).toContain("customerEmail");
    expect(fields).toContain("lines.0.widthCm");
  });

  it("reports a non object body on the root", () => {
    const result = quoteInputSchema.safeParse("hello");
    expect(toFieldErrors(result.error!)[0]?.field).toBe("(root)");
  });
});
