<script setup>
import { reactive, ref } from "vue";
import { parseEuros } from "./quotes.js";

// "save" is an async function given by the parent: it receives
// { customer, item, amountCents } and returns a promise.
// A function prop (instead of an emitted event) lets the form wait for the result.
const props = defineProps({ save: { type: Function, required: true } });

const emptyValues = () => ({ customer: "", item: "", amount: "" });

// reactive() wraps an object: reading or writing its fields is tracked, no ".value".
const values = reactive(emptyValues());
const errors = ref({});
const sending = ref(false);
const failure = ref(null);

function validate() {
  const found = {};
  if (!values.customer.trim()) found.customer = "Customer is required.";
  if (!values.item.trim()) found.item = "Item is required.";
  if (parseEuros(values.amount) === null) found.amount = "Enter a positive amount, like 1890,50.";
  return found;
}

async function submit() {
  errors.value = validate();
  if (Object.keys(errors.value).length > 0) return;

  sending.value = true;
  failure.value = null;
  try {
    await props.save({
      customer: values.customer.trim(),
      item: values.item.trim(),
      amountCents: parseEuros(values.amount),
    });
    Object.assign(values, emptyValues()); // reset the form
  } catch (err) {
    failure.value = err.message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <!-- ".prevent" calls event.preventDefault(): no full page reload -->
  <form novalidate aria-labelledby="form-title" @submit.prevent="submit">
    <h2 id="form-title">New quote</h2>

    <label>
      Customer
      <input v-model="values.customer" name="customer" />
    </label>
    <p v-if="errors.customer" role="alert">{{ errors.customer }}</p>

    <label>
      Item
      <input v-model="values.item" name="item" />
    </label>
    <p v-if="errors.item" role="alert">{{ errors.item }}</p>

    <label>
      Amount (€)
      <input v-model="values.amount" name="amount" inputmode="decimal" />
    </label>
    <p v-if="errors.amount" role="alert">{{ errors.amount }}</p>

    <p v-if="failure" role="alert">Could not save: {{ failure }}</p>
    <button type="submit" :disabled="sending">
      {{ sending ? "Saving..." : "Add quote" }}
    </button>
  </form>
</template>
