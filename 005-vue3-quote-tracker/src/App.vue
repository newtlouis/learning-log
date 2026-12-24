<script setup>
import { httpApi } from "./api.js";
import QuoteForm from "./QuoteForm.vue";
import QuoteList from "./QuoteList.vue";
import { useQuotes } from "./useQuotes.js";

// Tests pass a fake api; the real app uses the default one.
const props = defineProps({ api: { type: Object, default: () => httpApi } });

const { quotes, status, add } = useQuotes(props.api);
</script>

<template>
  <main>
    <h1>Quote tracker</h1>
    <QuoteForm :save="add" />
    <p v-if="status === 'loading'">Loading...</p>
    <p v-else-if="status === 'error'" role="alert">Could not load the quotes.</p>
    <QuoteList v-else :quotes="quotes" />
  </main>
</template>
