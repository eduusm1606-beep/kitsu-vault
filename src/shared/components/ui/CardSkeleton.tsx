export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl bg-slate-800/60 overflow-hidden">
      <div className="aspect-[2/3] bg-slate-700" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-slate-700" />
        <div className="h-3 w-1/2 rounded bg-slate-700" />
      </div>
    </div>
  );
}