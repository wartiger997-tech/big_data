import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Beaker, Boxes, GraduationCap, Layers } from "lucide-react";
import { tracks, totalExercises } from "@/lib/content/practice";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Practice",
  description:
    "Graded practice for IIT Madras coursework, big-data frameworks and framework internals — with starter code, hints, reference solutions and checkpoints.",
};

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

const ICONS = [GraduationCap, Boxes, Layers];

export default function PracticePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="green">practice</Badge>
        <Badge variant="outline">{totalExercises} exercises</Badge>
        <Badge variant="outline">starter · hints · solution</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Practice lab</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
        Reading a diagram is not the same as building one. Each exercise gives you a real prompt, a
        starter, graduated hints and a reference solution — plus checkpoints that act as the rubric.
      </p>

      <div className="mt-8 grid gap-3 lg:grid-cols-3">
        {tracks.map((t, i) => {
          const Icon = ICONS[i] ?? Beaker;
          return (
            <Link key={t.slug} href={`/practice/${t.slug}`} className="group">
              <Card className="flex h-full flex-col p-4 transition-transform group-hover:-translate-y-[2px] group-hover:shadow-[2.5px_4px_0_var(--ink)]">
                <div className="flex items-start justify-between">
                  <span className={`flex size-9 items-center justify-center rounded-lg border-[1.5px] border-ink ${ACCENT[t.accent]}`}>
                    <Icon className="size-4" />
                  </span>
                  <span className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
                    {t.exercises.length} tasks
                  </span>
                </div>
                <h2 className="mt-3 text-[15px] font-bold group-hover:text-rust">{t.title}</h2>
                <p className="mt-1.5 flex-1 text-[11.5px] leading-relaxed text-muted">{t.blurb}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rust">
                  open track <ArrowRight className="size-3" />
                </span>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          ["01", "Attempt", "Read the prompt, write code in your own editor. Do not peek."],
          ["02", "Hint", "Stuck? Open one hint at a time — each is a nudge, not the answer."],
          ["03", "Check", "Reveal the solution, then tick every checkpoint honestly."],
        ].map(([n, t, b]) => (
          <div key={n} className="rounded-lg border-[1.5px] border-ink bg-card p-3.5 shadow-[var(--pop-sm)]">
            <span className="text-[10px] font-bold text-rust">{n}</span>
            <h3 className="mt-1 text-[12.5px] font-bold">{t}</h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}