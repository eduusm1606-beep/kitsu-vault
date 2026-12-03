import { useFavorites } from "../hooks/useFavorites";
import type { FavoriteItem } from "../types/favorite.types";

export function FavoriteButton({ item }: { item: FavoriteItem }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(item.id);
  return (
    <button onClick={() => toggleFavorite(item)} aria-label="Alternar favorito">
      {active ? "❤️" : "🤍"}
    </button>
  );
}