import { describe, expect, it } from "vitest";
import { filterQuotes, formatCents, parseEuros, totalCents } from "../src/quotes.js";

const quotes = [
  { id: 1, customer: "Mme Durand", item: "Stone effect coffee table", amountCents: 189000 },
  { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 },
];

describe("parseEuros", () => {
  it.each([
    ["1890", 189000],
    ["1890,50", 189050],
    ["1890.5", 189050],
    [" 12 ", 1200],
  ])("reads %s as %i cents", (text, cents) => {
    expect(parseEuros(text)).toBe(cents);
  });

  it.each(["", "abc", "-5", "0", "1,234", "12 €"])("rejects %j", (text) => {
    expect(parseEuros(text)).toBeNull();
  });
});

describe("formatCents", () => {
  it("shows euros with two decimals", () => {
    // Intl uses a narrow no-break space as thousands separator, so normalise spaces.
    expect(formatCents(95050).replace(/\s/g, " ")).toBe("950,50 €");
  });
});

describe("filterQuotes", () => {
  it("returns everything for an empty search", () => {
    expect(filterQuotes(quotes, "  ")).toEqual(quotes);
  });

  it("matches customer or item, ignoring case", () => {
    expect(filterQuotes(quotes, "DURAND")).toEqual([quotes[0]]);
    expect(filterQuotes(quotes, "console")).toEqual([quotes[1]]);
  });

  it("returns nothing when nothing matches", () => {
    expect(filterQuotes(quotes, "zzz")).toEqual([]);
  });
});

describe("totalCents", () => {
  it("adds integer cents", () => {
    expect(totalCents(quotes)).toBe(284050);
    expect(totalCents([])).toBe(0);
  });
});
