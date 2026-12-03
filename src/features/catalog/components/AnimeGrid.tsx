import type { ReactNode } from "react";
import { CardSkeleton } from "@/shared/components/ui/CardSkeleton";
import type { AnimeSummary } from "../types/catalog.types";
import { AnimeCard } from "./AnimeCard";

interface AnimeGridProps {
  animes: AnimeSummary[];
  isLoading: boolean;
  renderAction?: (anime: AnimeSummary) => ReactNode;
}

export function AnimeGrid({ animes, isLoading, renderAction }: AnimeGridProps) {
  if (isLoading) return <div className="grid grid-cols-2 md:grid-cols-5 gap-4"><CardSkeleton /></div>;
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {animes.map((a) => <AnimeCard key={a.id} anime={a} actionSlot={renderAction?.(a)} />)}
    </div>
  );
}