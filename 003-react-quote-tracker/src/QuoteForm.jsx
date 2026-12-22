import { useState } from "react";
import { parseEuros } from "./quotes.js";

const empty = { customer: "", item: "", amount: "" };

// onSubmit receives { customer, item, amountCents } and returns a promise.
export default function QuoteForm({ onSubmit }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);

  // One handler for the three inputs: the input name is the key in the state.
  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  function validate() {
    const found = {};
    if (!values.customer.trim()) found.customer = "Customer is required.";
    if (!values.item.trim()) found.item = "Item is required.";
    if (parseEuros(values.amount) === null) found.amount = "Enter a positive amount, like 1890,50.";
    return found;
  }

  async function submit(e) {
    e.preventDefault(); // no full page reload
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSending(true);
    setFailure(null);
    try {
      await onSubmit({
        customer: values.customer.trim(),
        item: values.item.trim(),
        amountCents: parseEuros(values.amount),
      });
      setValues(empty);
    } catch (err) {
      setFailure(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-labelledby="form-title">
      <h2 id="form-title">New quote</h2>

      <label>
        Customer
        <input name="customer" value={values.customer} onChange={change} />
      </label>
      {errors.customer && <p role="alert">{errors.customer}</p>}

      <label>
        Item
        <input name="item" value={values.item} onChange={change} />
      </label>
      {errors.item && <p role="alert">{errors.item}</p>}

      <label>
        Amount (€)
        <input name="amount" value={values.amount} onChange={change} inputMode="decimal" />
      </label>
      {errors.amount && <p role="alert">{errors.amount}</p>}

      {failure && <p role="alert">Could not save: {failure}</p>}
      <button type="submit" disabled={sending}>
        {sending ? "Saving..." : "Add quote"}
      </button>
    </form>
  );
}
