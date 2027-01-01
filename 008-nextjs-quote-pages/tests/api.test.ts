import { beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/quotes/route";
import { resetQuotes, validateQuoteInput } from "@/lib/quotes";

// Route handlers are plain functions: Request in, Response out. No server needed.
const post = (body: string) =>
  POST(new Request("http://test/api/quotes", { method: "POST", body }));

beforeEach(() => resetQuotes());

describe("GET /api/quotes", () => {
  it("lists every quote", async () => {
    const res = await GET(new Request("http://test/api/quotes"));
    expect(res.status).toBe(200);
    expect(await res.json()).toHaveLength(3);
  });

  it("filters by status", async () => {
    const res = await GET(new Request("http://test/api/quotes?status=sent"));
    const body = await res.json();
    expect(body).toHaveLength(1);
    expect(body[0].customer).toBe("Atelier Roche");
  });
});

describe("POST /api/quotes", () => {
  it("creates a draft quote with the next id", async () => {
    const res = await post(JSON.stringify({ customer: " Acme ", piece: "Table", amountEur: 900 }));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ id: 4, customer: "Acme", status: "draft" });

    const list = await (await GET(new Request("http://test/api/quotes"))).json();
    expect(list).toHaveLength(4);
  });

  it("answers 422 with one error per invalid field", async () => {
    const res = await post(JSON.stringify({ customer: "", piece: "Table", amountEur: -5 }));
    expect(res.status).toBe(422);
    const { errors } = await res.json();
    expect(Object.keys(errors).sort()).toEqual(["amountEur", "customer"]);
  });

  it("answers 400 when the body is not JSON", async () => {
    const res = await post("not json");
    expect(res.status).toBe(400);
  });
});

describe("validateQuoteInput", () => {
  it("rejects a string amount", () => {
    const result = validateQuoteInput({ customer: "A", piece: "B", amountEur: "12" });
    expect(result.ok).toBe(false);
  });
});
