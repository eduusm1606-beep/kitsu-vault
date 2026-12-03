export interface KitsuAnimeDetailAttributes {
  canonicalTitle?: string;
  synopsis?: string;
  coverImage?: {
    large?: string;
  } | null;
  youtubeVideoId?: string | null;
}

export interface KitsuEpisodeAttributes {
  number?: number;
  canonicalTitle?: string;
}

export interface AnimeDetail {
  id: string;
  title: string;
  synopsis: string;
  coverUrl: string | null;
  youtubeVideoId: string | null;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
}