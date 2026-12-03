import type { KitsuResource } from "@/shared/types/api.types";
import type {
  AnimeDetail,
  Episode,
  KitsuAnimeDetailAttributes,
  KitsuEpisodeAttributes,
} from "../types/detail.types";

export function mapAnimeDetail(
  raw: KitsuResource<KitsuAnimeDetailAttributes>
): AnimeDetail {
  return {
    id: raw.id,
    title: raw.attributes.canonicalTitle ?? "Sin título",
    synopsis: raw.attributes.synopsis ?? "Sin descripción.",
    coverUrl: raw.attributes.coverImage?.large ?? null,
    youtubeVideoId: raw.attributes.youtubeVideoId ?? null,
  };
}

export function mapEpisode(raw: KitsuResource<KitsuEpisodeAttributes>): Episode {
  return {
    id: raw.id,
    number: raw.attributes.number ?? 0,
    title: raw.attributes.canonicalTitle ?? `Episodio ${raw.attributes.number ?? ""}`,
  };
}