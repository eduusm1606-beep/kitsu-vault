export interface FavoriteItem {
  id: string;
  title: string;
  posterUrl: string;
}

export interface FavoritesContextValue {
  favorites: FavoriteItem[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (item: FavoriteItem) => void;
}