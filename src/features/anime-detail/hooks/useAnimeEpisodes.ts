import { useEffect, useState } from "react";
import type { Episode } from "../types/detail.types";
import { fetchAnimeEpisodes } from "../services/detailApi";
import { mapEpisode } from "../services/detailMapper";

export function useAnimeEpisodes(animeId: string) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [settledId, setSettledId] = useState("");

  const isLoading = Boolean(animeId) && settledId !== animeId;

  useEffect(() => {
    if (!animeId) return;

    let cancelled = false;

    fetchAnimeEpisodes(animeId)
      .then((res) => {
        if (!cancelled) {
          setEpisodes(res.data.map(mapEpisode));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setSettledId(animeId);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [animeId]);

  return { episodes, isLoading };
}