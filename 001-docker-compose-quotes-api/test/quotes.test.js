import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateQuote } from '../src/quotes.js';

test('accepts a valid quote and trims the text', () => {
  const result = validateQuote({ customer: '  Mme Durand ', item: 'Coffee table', amountCents: 189000 });
  assert.deepEqual(result, { quote: { customer: 'Mme Durand', item: 'Coffee table', amountCents: 189000 } });
});

test('reports every missing field at once', () => {
  const { errors } = validateQuote({});
  assert.deepEqual(Object.keys(errors).sort(), ['amountCents', 'customer', 'item']);
});

test('refuses amounts that are not whole positive cents', () => {
  for (const amountCents of [0, -5, 12.5, '1000', null]) {
    const { errors } = validateQuote({ customer: 'A', item: 'B', amountCents });
    assert.ok(errors.amountCents, `expected an error for ${JSON.stringify(amountCents)}`);
  }
});

test('refuses amounts above the limit', () => {
  const { errors } = validateQuote({ customer: 'A', item: 'B', amountCents: 10_000_001 });
  assert.equal(errors.amountCents, 'must be at most 10000000');
});

test('does not throw on input that is not an object', () => {
  for (const input of [null, 42, 'text', []]) {
    assert.ok(validateQuote(input).errors);
  }
});
