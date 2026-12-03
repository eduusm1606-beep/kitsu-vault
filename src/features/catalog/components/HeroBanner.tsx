import { Link } from "react-router";
import type { AnimeSummary } from "../types/catalog.types";

export function HeroBanner({ anime }: { anime: AnimeSummary }) {
  return (
    <section className="rounded-2xl bg-slate-900 p-8 flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold">{anime.title}</h1>
      <Link to={`/anime/${anime.id}`} className="text-orange-400 font-semibold">
        Ver detalles →
      </Link>
    </section>
  );
}