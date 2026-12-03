//import { useState } from "react";

export interface ReviewItem {
  id: string;
  content: string;
  rating: number;
}

export function useAnimeReviews(animeId: string) {
  const reviews: ReviewItem[] = [];
  return { animeId, reviews };
}