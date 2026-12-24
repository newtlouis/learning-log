import { onMounted, ref } from "vue";

// A composable: reactive state + lifecycle, with no markup.
// It is the Vue counterpart of the useQuotes hook in project 003.
export function useQuotes(api) {
  const quotes = ref([]);
  const status = ref("loading"); // loading | ready | error

  async function load() {
    try {
      quotes.value = await api.list();
      status.value = "ready";
    } catch {
      status.value = "error";
    }
  }

  // Not optimistic: the list changes only once the server has confirmed.
  async function add(input) {
    const created = await api.create(input);
    quotes.value.push(created);
  }

  // Runs when the component that calls useQuotes() is mounted.
  onMounted(load);

  return { quotes, status, add };
}
