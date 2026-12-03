import { useEffect, useState } from "react";
import type { AnimeSummary } from "../types/catalog.types";
import { fetchTrendingAnime } from "../services/catalogApi";
import { mapAnimeSummary } from "../services/catalogMapper";

export function useTrendingAnime() {
  const [animes, setAnimes] = useState<AnimeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrendingAnime().then((res) => setAnimes(res.data.map(mapAnimeSummary))).finally(() => setIsLoading(false));
  }, []);

  return { animes, isLoading };
}