import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getTrack, tracks } from "@/lib/content/practice";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track } = await params;
  const t = getTrack(track);
  return { title: t ? `${t.title} — practice` : "Practice", description: t?.blurb };
}

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/practice" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> all tracks
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`flex size-10 items-center justify-center rounded-lg border-[1.5px] border-ink text-[13px] font-bold ${ACCENT[track.accent]}`}>
          {track.exercises.length}
        </span>
        <Badge variant="outline">practice track</Badge>
        <Badge variant="outline">
          {track.exercises.reduce((n, e) => n + e.minutes, 0)} min total
        </Badge>
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{track.title}</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">{track.blurb}</p>

      <div className="mt-6 space-y-2">
        {track.exercises.map((e, i) => (
          <Link key={e.slug} href={`/practice/${track.slug}/${e.slug}`} className="group block">
            <Card className="flex items-center gap-3 p-3.5 transition-transform group-hover:-translate-y-[1px]">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-card-2 text-[11px] font-bold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold group-hover:text-rust">{e.title}</span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[8.5px] uppercase tracking-[0.1em] ${
                      e.level === "challenge"
                        ? "border-ink bg-rust text-paper"
                        : e.level === "core"
                          ? "border-ink/25 bg-green text-ink"
                          : "border-line bg-card-2 text-muted"
                    }`}
                  >
                    {e.level}
                  </span>
                </span>
                <span className="mt-1 line-clamp-1 block text-[10.5px] text-muted">{e.prompt}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1 text-[10px] text-muted sm:flex">
                <Clock className="size-3" /> {e.minutes}m
              </span>
              <ArrowRight className="size-3.5 shrink-0 text-muted-2 group-hover:text-ink" />
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-line bg-card p-4 text-[11.5px] leading-relaxed text-muted">
        Every exercise is self-contained. The reference solution is one valid answer, not the only one —
        if your approach passes the checkpoints, it is correct.
      </div>
    </div>
  );
}