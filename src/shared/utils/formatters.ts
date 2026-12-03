export function formatRating(rating: string | null): string {
  if (!rating) return "Sin puntuación";
  return `${Math.round(Number(rating))}%`;
}

export function formatYear(dateString: string | null): string {
  return dateString ? new Date(dateString).getFullYear().toString() : "N/D";
}