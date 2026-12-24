<script setup>
import { computed, ref } from "vue";
import { filterQuotes, formatCents, totalCents } from "./quotes.js";

// Props: data coming from the parent. They are read-only here.
const props = defineProps({ quotes: { type: Array, required: true } });

// Local UI state: the text typed in the search box.
const search = ref("");

// Derived data: recomputed only when "props.quotes" or "search" change, never stored by hand.
const visible = computed(() => filterQuotes(props.quotes, search.value));
const total = computed(() => formatCents(totalCents(visible.value)));
</script>

<template>
  <section aria-labelledby="list-title">
    <h2 id="list-title">Quotes</h2>
    <label>
      Search
      <input v-model="search" type="search" />
    </label>

    <p v-if="visible.length === 0">No quote found.</p>
    <ul v-else>
      <li v-for="q in visible" :key="q.id">
        <strong>{{ q.customer }}</strong>: {{ q.item }} <span>{{ formatCents(q.amountCents) }}</span>
      </li>
    </ul>

    <p>
      {{ visible.length }} quote(s), total <output>{{ total }}</output>
    </p>
  </section>
</template>
