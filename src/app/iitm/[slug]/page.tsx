import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Target } from "lucide-react";
import { subjects } from "@/lib/content/iitm";
import { Diagram } from "@/components/course/diagram";
import { LessonPlayer } from "@/components/course/lesson-player";
import type { Lesson } from "@/lib/content/types";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function generateStaticParams() {
  return subjects.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = subjects.find((x) => x.slug === slug);
  return { title: s ? `${s.short} — ${s.name}` : "Subject", description: s?.summary };
}

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = subjects.find((x) => x.slug === slug);
  if (!s) notFound();
  const idx = subjects.findIndex((x) => x.slug === slug);
  const lesson: Lesson | null = s.steps?.length
    ? {
        slug: s.slug,
        title: s.name,
        summary: s.summary,
        minutes: Math.max(10, s.steps.length * 3),
        accent: s.accent,
        tags: [s.short, "IITM BS"],
        objectives: s.outcomes,
        steps: s.steps,
        takeaway: s.takeaway ?? s.outcomes[0],
      }
    : null;
  const prev = subjects[idx - 1];
  const next = subjects[idx + 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/iitm" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> all subjects
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex h-9 items-center rounded-lg border-[1.5px] border-ink px-2.5 text-[11px] font-bold ${ACCENT[s.accent]}`}>
              {s.short}
            </span>
            <Badge variant="outline">{s.credits}</Badge>
            <Badge variant="default">IITM BS</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{s.name}</h1>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{s.summary}</p>

          <h2 className="mt-6 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            <Target className="size-3.5" /> learning outcomes
          </h2>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {s.outcomes.map((o) => (
              <div key={o} className="flex gap-2 rounded-md border border-line bg-card px-2.5 py-2 text-[11px] leading-snug text-ink-2">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-green-3" />
                {o}
              </div>
            ))}
          </div>

          <h2 className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">topics</h2>
          <div className="mt-2 space-y-2">
            {s.topics.map((t, i) => (
              <Card key={t.title} className="p-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded border border-line bg-card-2 text-[10px] font-bold">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[12.5px] font-bold">{t.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{t.body}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {lesson && (
            <section className="mt-8">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                  step-through lesson
                </h2>
                <span className="text-[10px] text-muted">
                  {lesson.steps.length} steps · use ← → to move
                </span>
              </div>
              <div className="mt-2">
                <LessonPlayer key={s.slug} lesson={lesson} moduleTitle={`IITM · ${s.short}`} />
              </div>
            </section>
          )}

          <h2 className="mt-8 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">code you will write</h2>
          <div className="mt-2 overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
              <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#cfe3b2]">{s.code.label ?? s.code.lang}</span>
              <span className="text-[9.5px] text-white/40">{s.code.lang}</span>
            </div>
            <pre className="overflow-x-auto p-3.5 text-[11.5px] leading-relaxed text-[#f2e9db]">
              <code>{s.code.source}</code>
            </pre>
          </div>
        </div>

        <div className="lg:sticky lg:top-20">
          <div className="pop-card overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-line bg-card-2 px-3 py-2">
              <span className="text-[9.5px] uppercase tracking-[0.18em] text-muted">3d figure</span>
              <span className="text-[9.5px] text-muted">drag to orbit</span>
            </div>
            <div className="h-[340px]">
              <Diagram kind={s.diagram.kind} active={s.diagram.active} labels={s.diagram.labels} />
            </div>
            {s.diagram.caption && (
              <div className="border-t border-line px-3 py-2 text-[10px] text-muted">{s.diagram.caption}</div>
            )}
          </div>

          <Card className="mt-3 p-3">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">in the big-data course</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              {s.slug === "mad"
                ? "MAD is the deployment layer for every exercise: containerise the ingest API, put Postgres behind it, and ship it."
                : s.slug === "big-data-analytics"
                  ? "This subject is the spine of modules 02–07: HDFS, Spark, Kafka, Flink and the lakehouse."
                  : "The course assumes this subject and applies it to distributed data problems."}
            </p>
            <Link
              href={s.slug === "big-data-analytics" ? "/course/hadoop/hdfs" : "/course/foundations/distributed-primer"}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-rust hover:underline"
            >
              go to the matching lesson <ArrowRight className="size-3" />
            </Link>
          </Card>

          <div className="mt-3 flex items-center justify-between gap-2">
            {prev ? (
              <Link href={`/iitm/${prev.slug}`} className="text-[11px] text-muted hover:text-ink">
                ← {prev.short}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/iitm/${next.slug}`} className="text-right text-[11px] text-muted hover:text-ink">
                {next.short} →
              </Link>
            )}
          </div>

          <a
            href="https://study.iitm.ac.in/"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-[10.5px] text-muted hover:text-ink"
          >
            verify against the official programme <ExternalLink className="size-3" />
          </a>
        </div>
      </div>
    </div>
  );
}