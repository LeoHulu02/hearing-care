export default function ProductsLoading() {
  return (
    <div>
      <div className="mb-8 h-8 w-40 animate-pulse rounded-md bg-surface-muted" />
      <div className="mb-6 h-20 animate-pulse rounded-md bg-surface-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse border border-border p-4">
            <div className="mb-3 aspect-[4/3] rounded-md bg-surface-muted" />
            <div className="mb-2 h-4 w-2/3 rounded bg-surface-muted" />
            <div className="h-3 w-full rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
