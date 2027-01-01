import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import QuotesPage from "@/app/quotes/page";
import { resetQuotes } from "@/lib/quotes";

beforeEach(() => resetQuotes());

// A server component is an async function that returns JSX: await it, then render.
async function render(status?: string) {
  const element = await QuotesPage({ searchParams: Promise.resolve({ status }) });
  return renderToStaticMarkup(element);
}

describe("quotes page (server component)", () => {
  it("shows all quotes without a filter", async () => {
    const html = await render();
    expect(html).toContain("Atelier Roche");
    expect(html).toContain("Maison Vallée");
  });

  it("filters from the search params", async () => {
    const html = await render("accepted");
    expect(html).toContain("Studio Lumen");
    expect(html).not.toContain("Atelier Roche");
  });

  it("says when nothing matches", async () => {
    expect(await render("unknown")).toContain("No quote for this filter.");
  });
});
