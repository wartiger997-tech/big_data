import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, GraduationCap, Info } from "lucide-react";
import { iitmMeta, subjects } from "@/lib/content/iitm";
import { Diagram } from "@/components/course/diagram";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "IIT Madras BS Data Science",
  description:
    "Subject-by-subject map of the IIT Madras BS in Data Science and Applications: MAD, Python, DBMS, mathematics, statistics, machine learning, deep learning, big data analytics, cloud and software engineering.",
};

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default function IITMPage() {
  return (
    <div>
      <section className="border-b-[1.5px] border-ink bg-orange/30">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="rust">degree map</Badge>
              <Badge variant="outline">{subjects.length} subjects</Badge>
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              IIT Madras
              <br />
              BS Data Science
            </h1>
            <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-ink-2">
              A subject-by-subject companion to the {iitmMeta.programme}. Each page has the topics, the
              outcomes, a 3D figure and runnable code — including <b>MAD</b>, the Modern Application
              Development course that turns Python knowledge into shipped software.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/iitm/mad"
                className="inline-flex h-10 items-center gap-2 rounded-lg border-[1.5px] border-ink bg-ink px-4 text-[12.5px] font-semibold text-paper shadow-[var(--pop-sm)] hover:-translate-y-[1px]"
              >
                <GraduationCap className="size-4" /> start with MAD
              </Link>
              <a
                href={iitmMeta.official}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border-[1.5px] border-ink bg-card px-4 text-[12.5px] font-semibold shadow-[var(--pop-sm)] hover:-translate-y-[1px]"
              >
                official programme <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="pop-card h-[300px] overflow-hidden p-0">
            <Diagram kind="request" active={["client", "lb", "web1", "db"]} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex gap-2 rounded-lg border border-line bg-card p-3 text-[11px] leading-relaxed text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          <p>{iitmMeta.note}</p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <Link key={s.slug} href={`/iitm/${s.slug}`} className="group">
              <Card className="flex h-full flex-col p-4 transition-transform group-hover:-translate-y-[2px] group-hover:shadow-[2.5px_4px_0_var(--ink)]">
                <div className="flex items-start justify-between gap-2">
                  <span className={`flex h-8 min-w-8 items-center justify-center rounded-md border-[1.5px] border-ink px-1.5 text-[10px] font-bold ${ACCENT[s.accent]}`}>
                    {s.short}
                  </span>
                  <span className="text-[9.5px] uppercase tracking-[0.1em] text-muted">{s.credits}</span>
                </div>
                <h2 className="mt-3 text-[13.5px] font-bold leading-snug group-hover:text-rust">{s.name}</h2>
                <p className="mt-1.5 line-clamp-3 flex-1 text-[11px] leading-relaxed text-muted">{s.summary}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rust">
                  syllabus & code <ArrowRight className="size-3" />
                </span>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="text-[15px] font-bold">Why MAD matters for big data</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Every pipeline in this course is an application: a FastAPI ingest service, a Postgres metadata
              store, a containerised Flink job, a CI pipeline. MAD is the engineering layer that makes those
              artefacts reproducible, testable and deployable — the difference between a notebook and a
              platform.
            </p>
            <Link href="/iitm/mad" className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-rust hover:underline">
              read the MAD page <ArrowRight className="size-3" />
            </Link>
          </Card>
          <Card className="p-5">
            <h2 className="text-[15px] font-bold">How the subjects connect</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Python and Computational Thinking build the vocabulary. DBMS and Statistics build the model.
              Machine Learning and Deep Learning build the inference. Big Data Analytics and Cloud Computing
              build the platform. MAD and Software Engineering make it operable.
            </p>
            <Link href="/course" className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-rust hover:underline">
              see the big-data course <ArrowRight className="size-3" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}