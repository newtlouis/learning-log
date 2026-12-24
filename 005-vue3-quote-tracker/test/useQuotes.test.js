import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it, vi } from "vitest";
import { useQuotes } from "../src/useQuotes.js";

const existing = { id: 1, customer: "Mme Durand", item: "Coffee table", amountCents: 189000 };

// A composable needs a component around it, because onMounted must run inside one.
function withComposable(api) {
  let result;
  const Host = defineComponent({
    setup() {
      result = useQuotes(api);
      return () => h("div");
    },
  });
  mount(Host);
  return result;
}

describe("useQuotes", () => {
  it("starts in loading, then holds the list", async () => {
    const api = { list: vi.fn().mockResolvedValue([existing]), create: vi.fn() };
    const state = withComposable(api);

    expect(state.status.value).toBe("loading");
    await flushPromises();

    expect(state.status.value).toBe("ready");
    expect(state.quotes.value).toEqual([existing]);
  });

  it("goes to error when the list fails", async () => {
    const api = { list: vi.fn().mockRejectedValue(new Error("HTTP 500")), create: vi.fn() };
    const state = withComposable(api);
    await flushPromises();
    expect(state.status.value).toBe("error");
  });

  it("adds the created quote only after the server answered", async () => {
    const created = { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 };
    const api = {
      list: vi.fn().mockResolvedValue([existing]),
      create: vi.fn().mockResolvedValue(created),
    };
    const state = withComposable(api);
    await flushPromises();

    await state.add({ customer: "M. Martin", item: "Console", amountCents: 95050 });
    expect(state.quotes.value).toEqual([existing, created]);
  });

  it("keeps the list unchanged when the creation fails", async () => {
    const api = {
      list: vi.fn().mockResolvedValue([existing]),
      create: vi.fn().mockRejectedValue(new Error("HTTP 500")),
    };
    const state = withComposable(api);
    await flushPromises();

    await expect(state.add({})).rejects.toThrow("HTTP 500");
    expect(state.quotes.value).toEqual([existing]);
  });
});
