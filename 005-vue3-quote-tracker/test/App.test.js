import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import App from "../src/App.vue";

const existing = { id: 1, customer: "Mme Durand", item: "Coffee table", amountCents: 189000 };

describe("App", () => {
  it("shows a loading message, then the quotes", async () => {
    const api = { list: vi.fn().mockResolvedValue([existing]), create: vi.fn() };
    const wrapper = mount(App, { props: { api } });

    expect(wrapper.text()).toContain("Loading...");
    await flushPromises();

    expect(wrapper.text()).not.toContain("Loading...");
    expect(wrapper.text()).toContain("Mme Durand");
  });

  it("shows an error when the list cannot be loaded", async () => {
    const api = { list: vi.fn().mockRejectedValue(new Error("HTTP 500")), create: vi.fn() };
    const wrapper = mount(App, { props: { api } });
    await flushPromises();
    expect(wrapper.text()).toContain("Could not load the quotes.");
  });

  it("adds a created quote to the list once the server answers", async () => {
    const created = { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 };
    const api = {
      list: vi.fn().mockResolvedValue([existing]),
      create: vi.fn().mockResolvedValue(created),
    };
    const wrapper = mount(App, { props: { api } });
    await flushPromises();

    await wrapper.find("input[name=customer]").setValue("M. Martin");
    await wrapper.find("input[name=item]").setValue("Console");
    await wrapper.find("input[name=amount]").setValue("950,50");
    await wrapper.find("form").trigger("submit");
    await flushPromises();

    expect(api.create).toHaveBeenCalledWith({
      customer: "M. Martin",
      item: "Console",
      amountCents: 95050,
    });
    expect(wrapper.findAll("li")).toHaveLength(2);
    expect(wrapper.text()).toContain("M. Martin");
  });
});
