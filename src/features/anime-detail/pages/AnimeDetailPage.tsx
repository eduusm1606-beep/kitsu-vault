import { useParams } from "react-router";
import { useAnimeDetail } from "../hooks/useAnimeDetail";
import { DetailHeader } from "../components/DetailHeader";

export function AnimeDetailPage() {
  const { id = "" } = useParams();
  const { anime } = useAnimeDetail(id);

  if (!anime) return <p className="p-6">Cargando ficha...</p>;
  return <div className="p-6"><DetailHeader anime={anime} /></div>;
}