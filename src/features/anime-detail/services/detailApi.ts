import { apiGet } from "@/shared/lib/apiClient";
import type { KitsuListResponse, KitsuResource } from "@/shared/types/api.types";
import type {
  KitsuAnimeDetailAttributes,
  KitsuEpisodeAttributes,
} from "../types/detail.types";

export function fetchAnimeById(id: string) {
  return apiGet<{ data: KitsuResource<KitsuAnimeDetailAttributes> }>(
    `/anime/${id}`
  );
}

export function fetchAnimeEpisodes(id: string) {
  return apiGet<KitsuListResponse<KitsuEpisodeAttributes>>(
    `/anime/${id}/episodes?page[limit]=20`
  );
}