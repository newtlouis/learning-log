import { describe, expect, it } from "vitest";
import { applyDiscount, formatEuros } from "../src/money.js";

describe("money", () => {
  it("formats cents as euros with a comma", () => {
    expect(formatEuros(123450)).toBe("1234,50 €");
    expect(formatEuros(5)).toBe("0,05 €");
  });

  it("applies a percentage discount and rounds to the cent", () => {
    expect(applyDiscount(10000, 10)).toBe(9000);
    expect(applyDiscount(999, 15)).toBe(849);
  });
});
