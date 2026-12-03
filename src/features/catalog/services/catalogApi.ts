import { apiGet } from "@/shared/lib/apiClient";
import type { KitsuListResponse } from "@/shared/types/api.types";
import type {
  KitsuAnimeAttributes,
  KitsuCategoryAttributes,
} from "../types/catalog.types";

export function fetchTrendingAnime() {
  return apiGet<KitsuListResponse<KitsuAnimeAttributes>>(
    "/trending/anime?limit=10"
  );
}

export function fetchAnimeCatalog(query: string, page = 1) {
  const offset = (page - 1) * 12;
  const filter = query ? `&filter[text]=${encodeURIComponent(query)}` : "";
  return apiGet<KitsuListResponse<KitsuAnimeAttributes>>(
    `/anime?page[limit]=12&page[offset]=${offset}${filter}`
  );
}

export function fetchCategories() {
  return apiGet<KitsuListResponse<KitsuCategoryAttributes>>(
    "/categories?page[limit]=12&sort=-totalMediaCount"
  );
}