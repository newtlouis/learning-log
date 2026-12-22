// Pure functions: no React here, so they are trivial to test.

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

// Amounts travel as integer cents. Only the display turns them into euros.
export function formatCents(cents) {
  return euro.format(cents / 100);
}

// "1890,50" or "1890.5" -> 189050. Returns null when the text is not a positive amount.
export function parseEuros(text) {
  const clean = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 ? cents : null;
}

// Case-insensitive search on customer and item.
export function filterQuotes(quotes, search) {
  const needle = search.trim().toLowerCase();
  if (!needle) return quotes;
  return quotes.filter((q) => `${q.customer} ${q.item}`.toLowerCase().includes(needle));
}

export function totalCents(quotes) {
  return quotes.reduce((sum, q) => sum + q.amountCents, 0);
}
