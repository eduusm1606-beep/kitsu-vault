import type { Category } from "../types/catalog.types";

interface CategoryChipsProps {
  categories: Category[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}

export function CategoryChips({ categories, selectedSlug, onSelect }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button key={cat.id} onClick={() => onSelect(selectedSlug === cat.slug ? null : cat.slug)} className="rounded-full px-3 py-1 bg-slate-800 text-sm">
          {cat.title}
        </button>
      ))}
    </div>
  );
}