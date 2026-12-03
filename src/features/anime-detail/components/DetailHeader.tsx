import type { ReactNode } from "react";
import type { AnimeDetail } from "../types/detail.types";

interface DetailHeaderProps {
  anime: AnimeDetail;
  actionSlot?: ReactNode;
  onOpenTrailer?: () => void;
}

export function DetailHeader({ anime, actionSlot }: DetailHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{anime.title}</h1>
        {actionSlot}
      </div>
      <p className="text-slate-300">{anime.synopsis}</p>
    </header>
  );
}