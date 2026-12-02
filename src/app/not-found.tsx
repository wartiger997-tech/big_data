import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-xl border-[1.5px] border-ink bg-orange shadow-[var(--pop)]">
        <Compass className="size-6" />
      </span>
      <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-muted">404 · off the map</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">This node does not exist.</h1>
      <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-muted">
        The page you followed is not part of the course. Head back to the curriculum, or search for the
        lesson, framework or subject you had in mind.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/course"
          className="inline-flex h-10 items-center gap-2 rounded-lg border-[1.5px] border-ink bg-ink px-4 text-[12.5px] font-semibold text-paper shadow-[var(--pop-sm)]"
        >
          <ArrowLeft className="size-4" /> back to the course
        </Link>
        <Link
          href="/practice"
          className="inline-flex h-10 items-center gap-2 rounded-lg border-[1.5px] border-ink bg-card px-4 text-[12.5px] font-semibold shadow-[var(--pop-sm)]"
        >
          practice exercises
        </Link>
      </div>
    </div>
  );
}