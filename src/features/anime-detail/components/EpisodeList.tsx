import type { Episode } from "../types/detail.types";

export function EpisodeList({ episodes }: { episodes: Episode[] }) {
  return (
    <ul className="divide-y divide-slate-800">
      {episodes.map((ep) => (
        <li key={ep.id} className="py-3">
          Ep. {ep.number}: {ep.title}
        </li>
      ))}
    </ul>
  );
}