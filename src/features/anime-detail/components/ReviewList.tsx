import type { ReviewItem } from "../hooks/useAnimeReviews";

export function ReviewList({ reviews }: { reviews: ReviewItem[] }) {
  return (
    <div className="space-y-4">
      {reviews.map((rev) => (
        <article key={rev.id} className="rounded-xl bg-slate-900 p-4 text-sm text-slate-300">
          {rev.content}
        </article>
      ))}
    </div>
  );
}