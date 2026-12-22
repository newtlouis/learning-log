import { useCallback, useEffect, useState } from "react";

// A custom hook: reusable state + effects, with no markup.
export function useQuotes(api) {
  const [quotes, setQuotes] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    let cancelled = false; // ignore the answer if the component left in the meantime
    api
      .list()
      .then((list) => {
        if (cancelled) return;
        setQuotes(list);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  // Not optimistic: the list changes only once the server has confirmed.
  const add = useCallback(
    async (input) => {
      const created = await api.create(input);
      setQuotes((current) => [...current, created]);
    },
    [api],
  );

  return { quotes, status, add };
}
