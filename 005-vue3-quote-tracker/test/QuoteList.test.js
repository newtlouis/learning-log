import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import QuoteList from "../src/QuoteList.vue";

const quotes = [
  { id: 1, customer: "Mme Durand", item: "Coffee table", amountCents: 189000 },
  { id: 2, customer: "M. Martin", item: "Console", amountCents: 95050 },
];

const text = (wrapper) => wrapper.text().replace(/\s/g, " ");

describe("QuoteList", () => {
  it("shows every quote and the total", () => {
    const wrapper = mount(QuoteList, { props: { quotes } });

    expect(wrapper.findAll("li")).toHaveLength(2);
    expect(wrapper.find("output").text().replace(/\s/g, " ")).toBe("2 840,50 €");
  });

  it("filters while the user types, and updates the total", async () => {
    const wrapper = mount(QuoteList, { props: { quotes } });

    // setValue sets the input value and fires the "input" event that v-model listens to.
    await wrapper.find("input[type=search]").setValue("console");

    expect(wrapper.findAll("li")).toHaveLength(1);
    expect(text(wrapper)).toContain("M. Martin");
    expect(text(wrapper)).toContain("1 quote(s)");
    expect(wrapper.find("output").text().replace(/\s/g, " ")).toBe("950,50 €");
  });

  it("says so when nothing matches", async () => {
    const wrapper = mount(QuoteList, { props: { quotes } });
    await wrapper.find("input[type=search]").setValue("zzz");
    expect(wrapper.text()).toContain("No quote found.");
  });

  it("follows the prop when the parent sends a longer list", async () => {
    const wrapper = mount(QuoteList, { props: { quotes } });
    await wrapper.setProps({ quotes: [...quotes, { id: 3, customer: "Mme Roy", item: "Shelf", amountCents: 5000 }] });
    expect(wrapper.findAll("li")).toHaveLength(3);
  });
});
