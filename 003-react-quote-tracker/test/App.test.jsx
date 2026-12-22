import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";

const existing = { id: 1, customer: "Mme Durand", item: "Coffee table", amountCents: 189000 };

describe("App", () => {
  it("shows a loading message, then the quotes", async () => {
    const api = { list: vi.fn().mockResolvedValue([existing]), create: vi.fn() };
    render(<App api={api} />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(await screen.findByText(/Mme Durand/)).toBeInTheDocument();
  });

  it("shows an error when the list cannot be loaded", async () => {
    const api = { list: vi.fn().mockRejectedValue(new Error("HTTP 500")), create: vi.fn() };
    render(<App api={api} />);
    expect(await screen.findByText("Could not load the quotes.")).toBeInTheDocument();
  });

  it("adds a created quote to the list once the server answers", async () => {
    const created = { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 };
    const api = {
      list: vi.fn().mockResolvedValue([existing]),
      create: vi.fn().mockResolvedValue(created),
    };
    const user = userEvent.setup();
    render(<App api={api} />);
    await screen.findByText(/Mme Durand/);

    await user.type(screen.getByLabelText("Customer"), "M. Martin");
    await user.type(screen.getByLabelText("Item"), "Console");
    await user.type(screen.getByLabelText("Amount (€)"), "950,50");
    await user.click(screen.getByRole("button", { name: "Add quote" }));

    expect(await screen.findByText(/M\. Martin/)).toBeInTheDocument();
    expect(api.create).toHaveBeenCalledWith({
      customer: "M. Martin",
      item: "Console",
      amountCents: 95050,
    });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
