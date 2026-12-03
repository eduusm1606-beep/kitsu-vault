interface CatalogFiltersProps {
  sort: string;
  onSortChange: (sort: string) => void;
}

export function CatalogFilters({ sort, onSortChange }: CatalogFiltersProps) {
  return (
    <select value={sort} onChange={(e) => onSortChange(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2">
      <option value="-userCount">Más populares</option>
      <option value="-averageRating">Mejor calificados</option>
    </select>
  );
}