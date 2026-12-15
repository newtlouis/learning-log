const MAX_AMOUNT_CENTS = 10_000_000; // 100,000.00 EUR: above that, a human calls the customer.

function requiredText(value, field, maxLength, errors) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors[field] = 'is required';
    return null;
  }
  if (value.trim().length > maxLength) {
    errors[field] = `must be at most ${maxLength} characters`;
    return null;
  }
  return value.trim();
}

// Returns { quote } when the input is valid, { errors } otherwise. Never throws.
export function validateQuote(input) {
  const errors = {};
  const data = input !== null && typeof input === 'object' ? input : {};

  const customer = requiredText(data.customer, 'customer', 100, errors);
  const item = requiredText(data.item, 'item', 200, errors);

  const amountCents = data.amountCents;
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    errors.amountCents = 'must be a positive integer (cents)';
  } else if (amountCents > MAX_AMOUNT_CENTS) {
    errors.amountCents = `must be at most ${MAX_AMOUNT_CENTS}`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }
  return { quote: { customer, item, amountCents } };
}
