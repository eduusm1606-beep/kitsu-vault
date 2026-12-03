import { useAnimeCatalog } from "../hooks/useAnimeCatalog";
import { SearchBar } from "../components/SearchBar";
import { AnimeGrid } from "../components/AnimeGrid";

export function CatalogPage() {
  const { items, query, setQuery, isLoading } = useAnimeCatalog();
  return (
    <div className="space-y-6 p-6">
      <SearchBar value={query} onChange={setQuery} />
      <AnimeGrid animes={items} isLoading={isLoading} />
    </div>
  );
}

