import { useEffect, useState } from "react";
import type { AnimeDetail } from "../types/detail.types";
import { fetchAnimeById } from "../services/detailApi";
import { mapAnimeDetail } from "../services/detailMapper";

export function useAnimeDetail(id: string) {
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  useEffect(() => {
    fetchAnimeById(id).then((res) => setAnime(mapAnimeDetail(res.data)));
  }, [id]);
  return { anime };
}