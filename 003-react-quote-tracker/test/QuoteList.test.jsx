import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import QuoteList from "../src/QuoteList.jsx";

const quotes = [
  { id: 1, customer: "Mme Durand", item: "Stone effect coffee table", amountCents: 189000 },
  { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 },
];

describe("QuoteList", () => {
  it("shows every quote and the total", () => {
    render(<QuoteList quotes={quotes} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText(/2 quote\(s\)/)).toBeInTheDocument();
  });

  it("filters while the user types, and updates the total", async () => {
    const user = userEvent.setup();
    render(<QuoteList quotes={quotes} />);

    await user.type(screen.getByLabelText("Search"), "durand");

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText(/Mme Durand/)).toBeInTheDocument();
    expect(screen.queryByText(/M\. Martin/)).not.toBeInTheDocument();
    expect(screen.getByText(/1 quote\(s\)/)).toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    const user = userEvent.setup();
    render(<QuoteList quotes={quotes} />);
    await user.type(screen.getByLabelText("Search"), "zzz");
    expect(screen.getByText("No quote found.")).toBeInTheDocument();
  });
});
