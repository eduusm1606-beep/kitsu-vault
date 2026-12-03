import type { KitsuResource } from "@/shared/types/api.types";
import type {
  AnimeSummary,
  Category,
  KitsuAnimeAttributes,
  KitsuCategoryAttributes,
} from "../types/catalog.types";

export function mapAnimeSummary(
  raw: KitsuResource<KitsuAnimeAttributes>
): AnimeSummary {
  return {
    id: raw.id,
    title: raw.attributes.canonicalTitle ?? "Sin título",
    posterUrl: raw.attributes.posterImage?.medium ?? "",
    rating: raw.attributes.averageRating ?? null,
    status: raw.attributes.status ?? "unknown",
  };
}

export function mapCategory(
  raw: KitsuResource<KitsuCategoryAttributes>
): Category {
  return {
    id: raw.id,
    title: raw.attributes.title ?? "Sin nombre",
    slug: raw.attributes.slug ?? raw.id,
  };
}