export function DashboardSkeleton({ label, overview = false }: { label: string; overview?: boolean }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-4">
      <span className="sr-only">{label}</span>
      {overview && <div aria-hidden="true" className="h-28 rounded-xl border border-border bg-muted motion-safe:animate-pulse" />}
      <div aria-hidden="true" className={overview ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-4" : "space-y-3"}>
        {Array.from({ length: overview ? 4 : 3 }, (_, index) => (
          <div key={index} className={`rounded-xl border border-border bg-muted motion-safe:animate-pulse ${overview ? "h-28" : "h-14"}`} />
        ))}
      </div>
    </div>
  );
}
