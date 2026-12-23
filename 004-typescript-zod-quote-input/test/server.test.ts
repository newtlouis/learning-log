import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/server.js";

const server = createApp();
let base = "";

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise((resolve) => server.close(resolve)));

const post = (body: string) =>
  fetch(`${base}/quotes`, { method: "POST", body, headers: { "content-type": "application/json" } });

describe("POST /quotes", () => {
  it("creates a quote from valid input", async () => {
    const res = await post(
      JSON.stringify({
        customerEmail: "A@B.fr",
        lines: [{ kind: "table", name: "T", quantity: 1, unitPriceCents: 120000, heightCm: 35 }],
        discountPercent: 10,
        deliveryDate: "2027-02-01",
      }),
    );
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ customerEmail: "a@b.fr", totalCents: 108000 });
  });

  it("returns 422 with field errors for invalid input", async () => {
    const res = await post(JSON.stringify({ customerEmail: "x", lines: [], deliveryDate: "?" }));
    expect(res.status).toBe(422);
    const { errors } = (await res.json()) as { errors: { field: string }[] };
    expect(errors.map((e) => e.field).sort()).toEqual(["customerEmail", "deliveryDate", "lines"]);
  });

  it("returns 400 for broken JSON", async () => {
    expect((await post("{oops")).status).toBe(400);
  });

  it("returns 404 elsewhere", async () => {
    expect((await fetch(`${base}/other`)).status).toBe(404);
  });
});
