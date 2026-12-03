import { useEffect, useState } from "react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import type { AnimeSummary } from "../types/catalog.types";
import { fetchAnimeCatalog } from "../services/catalogApi";
import { mapAnimeSummary } from "../services/catalogMapper";

export function useAnimeCatalog() {
  const [items, setItems] = useState<AnimeSummary[]>([]);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [settledKey, setSettledKey] = useState("");

  const debouncedQuery = useDebounce(query, 400);
  const requestKey = `${debouncedQuery}:${page}`;
  const isLoading = settledKey !== requestKey;

  useEffect(() => {
    let cancelled = false;

    fetchAnimeCatalog(debouncedQuery, page)
      .then((res) => {
        if (!cancelled) {
          setItems(res.data.map(mapAnimeSummary));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setSettledKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, page, requestKey]);

  return { items, page, setPage, query, setQuery, isLoading };
}