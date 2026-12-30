import { beforeAll, describe, expect, it } from "vitest";
import { QuoteStorage, defaultConfig } from "../src/storage.js";

const storage = new QuoteStorage(defaultConfig);
const pdf = Buffer.from("%PDF-1.4 fake quote 42");

beforeAll(async () => {
  await storage.init();
  await storage.upload("quote-42.pdf", pdf);
  await storage.upload("quote-43.pdf", Buffer.from("%PDF-1.4 fake quote 43"));
});

describe("private container with SAS links", () => {
  it("refuses an anonymous read", async () => {
    const url = `${defaultConfig.blobEndpoint}/quotes/quote-42.pdf`;
    const res = await fetch(url);
    expect(res.ok).toBe(false);
  });

  it("serves the blob through a valid SAS link", async () => {
    const res = await fetch(storage.createReadLink("quote-42.pdf", 60));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(Buffer.from(await res.arrayBuffer())).toEqual(pdf);
  });

  it("refuses an expired link", async () => {
    // Built as if it were created 10 minutes ago with a 60 second life.
    const past = new Date(Date.now() - 10 * 60_000);
    const res = await fetch(storage.createReadLink("quote-42.pdf", 60, past));
    expect(res.status).toBe(403);
  });

  it("refuses a link for another blob", async () => {
    const url = new URL(storage.createReadLink("quote-42.pdf", 60));
    url.pathname = url.pathname.replace("quote-42.pdf", "quote-43.pdf");
    const res = await fetch(url);
    expect(res.status).toBe(403);
  });

  it("refuses a write with a read-only link", async () => {
    const res = await fetch(storage.createReadLink("quote-42.pdf", 60), {
      method: "PUT",
      headers: { "x-ms-blob-type": "BlockBlob" },
      body: "tampered",
    });
    expect(res.status).toBe(403);
  });

  it("refuses a link that was edited to live longer", async () => {
    const url = new URL(storage.createReadLink("quote-42.pdf", 60));
    url.searchParams.set("se", new Date(Date.now() + 86_400_000).toISOString());
    const res = await fetch(url);
    expect(res.status).toBe(403);
  });

  it("rejects a lifetime above one hour", () => {
    expect(() => storage.createReadLink("quote-42.pdf", 7200)).toThrow(RangeError);
  });
});
