import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { modules, totalLessons, totalMinutes, totalSteps } from "@/lib/content/bigdata";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Course",
  description: "All seven modules of the big-data course, from the 3Vs to a full lakehouse capstone.",
};

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default function CoursePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">curriculum</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">The course</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
        {totalLessons} lessons · {totalSteps} animated steps · {Math.round(totalMinutes / 60)} hours. Each
        lesson is a 3D diagram you step through, followed by the configuration and code that makes it real.
      </p>

      <div className="mt-8 space-y-4">
        {modules.map((m) => (
          <Card key={m.slug} className="overflow-hidden p-0">
            <div className="grid gap-0 md:grid-cols-[240px_1fr]">
              <div className={`flex flex-col justify-between border-b border-line p-4 md:border-b-0 md:border-r ${ACCENT[m.accent]}`}>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/60">
                    module {m.number}
                  </span>
                  <h2 className="mt-1 text-lg font-bold leading-tight">{m.title}</h2>
                </div>
                <p className="mt-3 text-[10.5px] leading-relaxed text-ink/70">{m.blurb}</p>
              </div>
              <div className="p-2">
                {m.lessons.map((l, i) => (
                  <Link
                    key={l.slug}
                    href={`/course/${m.slug}/${l.slug}`}
                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-card-2"
                  >
                    <span className="w-5 shrink-0 text-[10px] text-muted-2">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-semibold group-hover:text-rust">{l.title}</span>
                      <span className="mt-0.5 block truncate text-[10.5px] text-muted">{l.summary}</span>
                    </span>
                    <span className="hidden shrink-0 items-center gap-1 text-[10px] text-muted sm:flex">
                      <Clock className="size-3" /> {l.minutes}m
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2 rounded-xl border-[1.5px] border-ink bg-card p-4">
        <Badge variant="green">new here?</Badge>
        <p className="text-[12px] text-muted">
          Start with <b className="text-ink">What makes data big</b> — it takes 7 minutes and sets up every
          later module.
        </p>
        <Link
          href="/course/foundations/what-is-big-data"
          className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-rust hover:underline"
        >
          begin <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}