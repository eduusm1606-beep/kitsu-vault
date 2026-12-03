export interface KitsuAnimeAttributes {
  canonicalTitle?: string;
  posterImage?: {
    medium?: string;
    large?: string;
  };
  averageRating?: string | null;
  status?: string;
}

export interface KitsuCategoryAttributes {
  title?: string;
  slug?: string;
}

export interface AnimeSummary {
  id: string;
  title: string;
  posterUrl: string;
  rating: string | null;
  status: string;
}

export interface Category {
  id: string;
  title: string;
  slug: string;
}