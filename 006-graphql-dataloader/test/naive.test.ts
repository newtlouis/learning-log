import { describe, expect, it } from "vitest";
import { createNaiveContext } from "../src/context.js";
import { Db } from "../src/db.js";
import { run } from "../src/run.js";
import { seed } from "../src/seed.js";

const QUERY = "{ quotes { id customer { name } lines { name } } }";

describe("naive resolvers", () => {
  it("return the right data", async () => {
    const db = new Db(seed());
    const result = await run("{ quote(id: 10) { status totalCents customer { name } } }", createNaiveContext(db));

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      quote: { status: "draft", totalCents: 225000, customer: { name: "Atelier Nord" } },
    });
  });

  it("show the N+1 problem: 1 query for the list, then 2 more per quote", async () => {
    const db = new Db(seed());
    await run(QUERY, createNaiveContext(db));

    // 1 (quotes) + 4 (one customer each) + 4 (one set of lines each)
    expect(db.queries).toHaveLength(9);
    // The same customer is fetched twice: nothing remembers it.
    expect(db.queries.filter((q) => q === "customers WHERE id = 1")).toHaveLength(2);
  });

  it("make the field `lines` and the field `totalCents` fetch the same rows twice", async () => {
    const db = new Db(seed());
    await run("{ quote(id: 10) { lines { name } totalCents } }", createNaiveContext(db));

    expect(db.queries.filter((q) => q === "lines WHERE quote_id = 10")).toHaveLength(2);
  });
});
