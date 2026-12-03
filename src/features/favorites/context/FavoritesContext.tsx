import { useState, type ReactNode } from "react";
import { getStorageItem, setStorageItem } from "@/shared/utils/storage";
import type { FavoriteItem } from "../types/favorite.types";
import { FavoritesContext } from "./context";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() =>
    getStorageItem("kitsu_favs", [])
  );

  const isFavorite = (id: string) => favorites.some((f) => f.id === id);

  const toggleFavorite = (item: FavoriteItem) => {
    const next = isFavorite(item.id)
      ? favorites.filter((f) => f.id !== item.id)
      : [...favorites, item];
    setFavorites(next);
    setStorageItem("kitsu_favs", next);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}