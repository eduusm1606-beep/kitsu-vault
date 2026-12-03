import { useFavorites } from "./useFavorites";

export function useFavoriteAnimes() {
  const { favorites, toggleFavorite } = useFavorites();
  return {
    favorites,
    count: favorites.length,
    toggleFavorite,
  };
}