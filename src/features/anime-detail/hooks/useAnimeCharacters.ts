// useAnimeCharacters.ts
export interface CharacterItem {
  id: string;
  name: string;
  imageUrl: string;
}

export function useAnimeCharacters(animeId: string) {
  const characters: CharacterItem[] = [];
  return { animeId, characters };
}

// useAnimeReviews.ts
export interface ReviewItem {
  id: string;
  content: string;
  rating: number;
}

export function useAnimeReviews(animeId: string) {
  const reviews: ReviewItem[] = [];
  return { animeId, reviews };
}