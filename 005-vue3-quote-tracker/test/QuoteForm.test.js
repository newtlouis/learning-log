import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import QuoteForm from "../src/QuoteForm.vue";

async function fill(wrapper, customer, item, amount) {
  await wrapper.find("input[name=customer]").setValue(customer);
  await wrapper.find("input[name=item]").setValue(item);
  await wrapper.find("input[name=amount]").setValue(amount);
}

describe("QuoteForm", () => {
  it("shows one message per invalid field and does not call save", async () => {
    const save = vi.fn();
    const wrapper = mount(QuoteForm, { props: { save } });

    await wrapper.find("form").trigger("submit");

    const alerts = wrapper.findAll("[role=alert]").map((a) => a.text());
    expect(alerts).toEqual([
      "Customer is required.",
      "Item is required.",
      "Enter a positive amount, like 1890,50.",
    ]);
    expect(save).not.toHaveBeenCalled();
  });

  it("sends trimmed values with the amount in cents, then empties the form", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const wrapper = mount(QuoteForm, { props: { save } });

    await fill(wrapper, "  M. Martin ", "Console", "950,50");
    await wrapper.find("form").trigger("submit");
    await flushPromises();

    expect(save).toHaveBeenCalledWith({ customer: "M. Martin", item: "Console", amountCents: 95050 });
    expect(wrapper.find("input[name=customer]").element.value).toBe("");
    expect(wrapper.find("[role=alert]").exists()).toBe(false);
  });

  it("disables the button while saving", async () => {
    let finish;
    const save = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    const wrapper = mount(QuoteForm, { props: { save } });

    await fill(wrapper, "M. Martin", "Console", "950");
    await wrapper.find("form").trigger("submit");

    const button = wrapper.find("button");
    expect(button.attributes("disabled")).toBeDefined();
    expect(button.text()).toBe("Saving...");

    finish();
    await flushPromises();
    expect(wrapper.find("button").attributes("disabled")).toBeUndefined();
  });

  it("keeps what the user typed and shows the error when saving fails", async () => {
    const save = vi.fn().mockRejectedValue(new Error("HTTP 500"));
    const wrapper = mount(QuoteForm, { props: { save } });

    await fill(wrapper, "M. Martin", "Console", "950");
    await wrapper.find("form").trigger("submit");
    await flushPromises();

    expect(wrapper.find("[role=alert]").text()).toBe("Could not save: HTTP 500");
    expect(wrapper.find("input[name=customer]").element.value).toBe("M. Martin");
  });
});
