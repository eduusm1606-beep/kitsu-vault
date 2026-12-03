import { useTrendingAnime } from "../hooks/useTrendingAnime";
import { HeroBanner } from "../components/HeroBanner";
import { AnimeGrid } from "../components/AnimeGrid";

export function HomePage() {
  const { animes, isLoading } = useTrendingAnime();
  return (
    <div className="space-y-8 p-6">
      {animes[0] && <HeroBanner anime={animes[0]} />}
      <AnimeGrid animes={animes} isLoading={isLoading} />
    </div>
  );
}