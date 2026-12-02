import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getExercise, tracks } from "@/lib/content/practice";
import { PracticeWorkbench } from "@/components/course/practice-workbench";
import { Badge } from "@/components/ui/badge";

export function generateStaticParams() {
  return tracks.flatMap((t) => t.exercises.map((e) => ({ track: t.slug, slug: e.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}): Promise<Metadata> {
  const { track, slug } = await params;
  const found = getExercise(track, slug);
  return { title: found ? found.exercise.title : "Exercise", description: found?.exercise.prompt };
}

export default async function ExercisePage({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}) {
  const { track, slug } = await params;
  const found = getExercise(track, slug);
  if (!found) notFound();
  const { track: t, exercise } = found;
  const idx = t.exercises.findIndex((e) => e.slug === slug);
  const prev = t.exercises[idx - 1];
  const next = t.exercises[idx + 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted">
        <Link href="/practice" className="hover:text-ink">practice</Link>
        <span>/</span>
        <Link href={`/practice/${t.slug}`} className="hover:text-ink">{t.title}</Link>
        <span>/</span>
        <span className="text-ink">{exercise.title}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="outline">
          exercise {idx + 1} / {t.exercises.length}
        </Badge>
        <Badge variant="default">{t.title}</Badge>
      </div>
      <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight sm:text-[32px]">
        {exercise.title}
      </h1>

      <div className="mt-5">
        <PracticeWorkbench exercise={exercise} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        {prev ? (
          <Link href={`/practice/${t.slug}/${prev.slug}`} className="group flex items-center gap-2">
            <ArrowLeft className="size-4 text-muted group-hover:text-ink" />
            <span>
              <span className="block text-[9.5px] uppercase tracking-[0.14em] text-muted">previous</span>
              <span className="block text-[12px] font-semibold group-hover:text-rust">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <Link href={`/practice/${t.slug}`} className="text-[11px] text-muted hover:text-ink">
            ← back to track
          </Link>
        )}
        {next ? (
          <Link href={`/practice/${t.slug}/${next.slug}`} className="group flex items-center gap-2 text-right">
            <span>
              <span className="block text-[9.5px] uppercase tracking-[0.14em] text-muted">next</span>
              <span className="block text-[12px] font-semibold group-hover:text-rust">{next.title}</span>
            </span>
            <ArrowRight className="size-4 text-muted group-hover:text-ink" />
          </Link>
        ) : (
          <Link href="/practice" className="text-[11px] font-semibold text-rust hover:underline">
            track complete · all practice →
          </Link>
        )}
      </div>
    </div>
  );
}