import { describe, expect, it } from "vitest";
import { createBatchedContext, createNaiveContext } from "../src/context.js";
import { Db } from "../src/db.js";
import { run } from "../src/run.js";
import { seed } from "../src/seed.js";

const QUERY = "{ quotes { id customer { name } lines { name } } }";

describe("batched resolvers", () => {
  it("return exactly the same data as the naive ones", async () => {
    const naive = await run(QUERY, createNaiveContext(new Db(seed())));
    const batched = await run(QUERY, createBatchedContext(new Db(seed())));

    expect(batched.errors).toBeUndefined();
    expect(batched.data).toEqual(naive.data);
  });

  it("use 3 queries whatever the number of quotes", async () => {
    const db = new Db(seed());
    await run(QUERY, createBatchedContext(db));

    expect(db.queries).toEqual([
      "quotes",
      "customers WHERE id IN (1,2)", // 4 quotes, 2 distinct customers: ids are deduplicated
      "lines WHERE quote_id IN (10,11,12,13)",
    ]);
  });

  it("fetch the lines once even when two fields need them", async () => {
    const db = new Db(seed());
    const result = await run("{ quote(id: 10) { lines { name } totalCents } }", createBatchedContext(db));

    expect(result.data).toMatchObject({ quote: { totalCents: 225000 } });
    expect(db.queries.filter((q) => q.startsWith("lines"))).toHaveLength(1);
  });

  it("answer each key with its own row although the database returns another order", async () => {
    const db = new Db(seed());
    // The fake database reverses customers: id 2 comes before id 1.
    const result = await run("{ quotes { id customer { name } } }", createBatchedContext(db));

    expect(result.data).toEqual({
      quotes: [
        { id: 10, customer: { name: "Atelier Nord" } },
        { id: 11, customer: { name: "Hotel du Lac" } },
        { id: 12, customer: { name: "Atelier Nord" } },
        { id: 13, customer: { name: "Hotel du Lac" } },
      ],
    });
  });

  it("give an empty list to a quote without lines", async () => {
    const data = seed();
    data.lines = data.lines.filter((l) => l.quoteId !== 11);
    const result = await run("{ quote(id: 11) { lines { name } totalCents } }", createBatchedContext(new Db(data)));

    expect(result.data).toEqual({ quote: { lines: [], totalCents: 0 } });
  });

  it("do not share cache between two requests", async () => {
    const db = new Db(seed());
    await run("{ quote(id: 10) { customer { name } } }", createBatchedContext(db));
    await run("{ quote(id: 10) { customer { name } } }", createBatchedContext(db));

    expect(db.queries.filter((q) => q.startsWith("customers"))).toHaveLength(2);
  });
});
