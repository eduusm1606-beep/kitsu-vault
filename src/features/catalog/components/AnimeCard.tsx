import type { ReactNode } from "react";
import { Link } from "react-router";
import type { AnimeSummary } from "../types/catalog.types";

interface AnimeCardProps {
  anime: AnimeSummary;
  actionSlot?: ReactNode;
}

export function AnimeCard({ anime, actionSlot }: AnimeCardProps) {
  return (
    <article className="relative rounded-xl bg-slate-900 overflow-hidden">
      <Link to={`/anime/${anime.id}`}>
        <img src={anime.posterUrl} alt={anime.title} className="aspect-[2/3] w-full object-cover" />
      </Link>
      <div className="p-3 flex justify-between items-center">
        <h3 className="font-semibold truncate">{anime.title}</h3>
        {actionSlot}
      </div>
    </article>
  );
}