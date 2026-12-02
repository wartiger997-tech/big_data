export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="h-3 w-32 animate-pulse rounded bg-line" />
      <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-line" />
      <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-line" />
      <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_340px]">
        <div className="h-[420px] animate-pulse rounded-xl border-[1.5px] border-line bg-card" />
        <div className="h-[420px] animate-pulse rounded-xl border-[1.5px] border-line bg-card" />
      </div>
      <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-muted">
        loading the diagram…
      </p>
    </div>
  );
}