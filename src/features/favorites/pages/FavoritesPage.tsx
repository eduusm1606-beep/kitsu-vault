import { useFavoriteAnimes } from "../hooks/useFavoriteAnimes";
import { EmptyFavorites } from "../components/EmptyFavorites";
import { FavoriteButton } from "../components/FavoriteButton";

export function FavoritesPage() {
  const { favorites } = useFavoriteAnimes();
  if (favorites.length === 0) return <EmptyFavorites />;
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-6">
      {favorites.map((fav) => <div key={fav.id}>{fav.title} <FavoriteButton item={fav} /></div>)}
    </div>
  );
}