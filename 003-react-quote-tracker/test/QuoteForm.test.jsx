import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import QuoteForm from "../src/QuoteForm.jsx";

async function fill(user, { customer = "", item = "", amount = "" }) {
  if (customer) await user.type(screen.getByLabelText("Customer"), customer);
  if (item) await user.type(screen.getByLabelText("Item"), item);
  if (amount) await user.type(screen.getByLabelText("Amount (€)"), amount);
}

describe("QuoteForm", () => {
  it("shows an error per invalid field and does not submit", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<QuoteForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Add quote" }));

    expect(screen.getByText("Customer is required.")).toBeInTheDocument();
    expect(screen.getByText("Item is required.")).toBeInTheDocument();
    expect(screen.getByText(/positive amount/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits integer cents and clears the form", async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    render(<QuoteForm onSubmit={onSubmit} />);

    await fill(user, { customer: " Mme Durand ", item: "Console", amount: "950,50" });
    await user.click(screen.getByRole("button", { name: "Add quote" }));

    expect(onSubmit).toHaveBeenCalledWith({
      customer: "Mme Durand",
      item: "Console",
      amountCents: 95050,
    });
    expect(screen.getByLabelText("Customer")).toHaveValue("");
  });

  it("keeps the typed values and shows the error when saving fails", async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error("server is down"));
    const user = userEvent.setup();
    render(<QuoteForm onSubmit={onSubmit} />);

    await fill(user, { customer: "Mme Durand", item: "Console", amount: "10" });
    await user.click(screen.getByRole("button", { name: "Add quote" }));

    expect(await screen.findByText(/Could not save: server is down/)).toBeInTheDocument();
    expect(screen.getByLabelText("Customer")).toHaveValue("Mme Durand");
  });
});
