// The only file that knows about HTTP. Components receive this object as a prop,
// so tests can pass a fake one and never touch the network.
export const httpApi = {
  async list() {
    const res = await fetch("/api/quotes");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  },

  async create(quote) {
    const res = await fetch("/api/quotes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(quote),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  },
};
