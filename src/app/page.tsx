import Link from "next/link";
import { ArrowRight, Boxes, Cpu, Database, GraduationCap, Layers, Play, Radio, Sparkles } from "lucide-react";
import { modules, totalLessons, totalMinutes, totalSteps } from "@/lib/content/bigdata";
import { frameworks } from "@/lib/content/frameworks";
import { subjects } from "@/lib/content/iitm";
import { Diagram } from "@/components/course/diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default function HomePage() {
  const featured = frameworks.slice(0, 8);
  return (
    <div>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden border-b-[1.5px] border-ink">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:py-16">
          <div className="animate-rise">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="green">interactive course</Badge>
              <Badge variant="outline">3d diagrams</Badge>
              <Badge variant="outline">iit madras aligned</Badge>
            </div>
            <h1 className="mt-5 text-[34px] font-bold leading-[1.06] tracking-tight sm:text-[46px]">
              Big data,
              <br />
              <span className="relative inline-block">
                <span className="relative z-10">one diagram</span>
                <span className="absolute inset-x-0 bottom-1 z-0 h-3 bg-green-2/70" />
              </span>{" "}
              at a time.
            </h1>
            <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-ink-2">
              HDFS, MapReduce, Spark, Kafka, Flink, Cassandra and the modern lakehouse — each idea is a
              step-through 3D scene with the code that makes it real. Built for the way engineers actually
              learn: <b>see the boxes move, then read the plan</b>.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Button asChild size="lg">
                <Link href="/course/foundations/what-is-big-data">
                  <Play /> Start lesson 01
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/lab">
                  <Boxes /> Open 3D lab
                </Link>
              </Button>
            </div>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-2">
              {[
                [String(totalLessons), "lessons"],
                [String(totalSteps), "animated steps"],
                [`${Math.round(totalMinutes / 60)}h`, "of material"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-lg border border-line bg-card px-3 py-2">
                  <dt className="text-[18px] font-bold leading-none">{n}</dt>
                  <dd className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="animate-rise">
            <div className="pop-card overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-line bg-card-2 px-3 py-2">
                <span className="text-[9.5px] uppercase tracking-[0.18em] text-muted">
                  fig. 01 — the request path
                </span>
                <span className="flex items-center gap-1 text-[9.5px] text-muted">
                  <span className="size-1.5 animate-pulse rounded-full bg-green-3" /> live
                </span>
              </div>
              <div className="h-[330px] sm:h-[380px]">
                <Diagram kind="request" active={["client", "lb", "web2", "db"]} />
              </div>
              <div className="flex items-center justify-between border-t border-line px-3 py-2 text-[10px] text-muted">
                <span>drag to orbit · scroll to zoom</span>
                <Link href="/course/foundations/distributed-primer" className="font-semibold text-ink hover:underline">
                  open lesson →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- modules */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">the curriculum</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Seven modules, bottom to top</h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/course">
              All modules <ArrowRight />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, i) => (
            <Link key={m.slug} href={`/course/${m.slug}`} className="group">
              <Card className="h-full p-4 transition-transform duration-200 group-hover:-translate-y-[2px] group-hover:shadow-[2.5px_4px_0_var(--ink)]">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex size-9 items-center justify-center rounded-lg border-[1.5px] border-ink text-[13px] font-bold ${ACCENT[m.accent]}`}
                  >
                    {m.number}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                    {m.lessons.length} lessons
                  </span>
                </div>
                <h3 className="mt-3 text-[15px] font-bold">{m.title}</h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{m.blurb}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {m.lessons.slice(0, 3).map((l) => (
                    <span key={l.slug} className="rounded border border-line bg-card-2 px-1.5 py-0.5 text-[9.5px] text-muted">
                      {l.title}
                    </span>
                  ))}
                  {m.lessons.length > 3 && (
                    <span className="rounded border border-line bg-card-2 px-1.5 py-0.5 text-[9.5px] text-muted">
                      +{m.lessons.length - 3}
                    </span>
                  )}
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-rust">
                  open module <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="sr-only">Module {i + 1}</span>
              </Card>
            </Link>
          ))}

          <Link href="/iitm" className="group">
            <Card className="h-full border-rust/60 bg-orange/40 p-4 transition-transform duration-200 group-hover:-translate-y-[2px]">
              <span className="flex size-9 items-center justify-center rounded-lg border-[1.5px] border-ink bg-orange">
                <GraduationCap className="size-4" />
              </span>
              <h3 className="mt-3 text-[15px] font-bold">IIT Madras BS Data Science</h3>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-2">
                MAD, Python, DBMS, ML, Deep Learning, Big Data Analytics and {subjects.length} subjects —
                each with its own page, syllabus map and code.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-rust">
                open the degree map <ArrowRight className="size-3" />
              </span>
            </Card>
          </Link>
        </div>
      </section>

      {/* ---------------------------------------------------------- how it works */}
      <section className="border-y-[1.5px] border-ink bg-sheet">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">how to use this</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">Read it like a system, not a wiki</h2>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                Every lesson is a sequence of 4–6 steps. Each step changes the 3D scene, states the one idea
                that matters, and shows the configuration or code that implements it. Use{" "}
                <kbd className="rounded border border-line bg-card px-1">←</kbd>{" "}
                <kbd className="rounded border border-line bg-card px-1">→</kbd> to move,{" "}
                <kbd className="rounded border border-line bg-card px-1">space</kbd> to autoplay,{" "}
                <kbd className="rounded border border-line bg-card px-1">R</kbd> to replay.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  [Cpu, "internals"],
                  [Database, "storage"],
                  [Radio, "streaming"],
                  [Layers, "orchestration"],
                  [Sparkles, "architecture"],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof Cpu;
                  return (
                    <span
                      key={String(label)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2 py-1 text-[10.5px] text-ink-2"
                    >
                      <I className="size-3" /> {String(label)}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["01", "Pick a module", "Foundations → Hadoop → Spark → Streaming → Storage → Ops → Architecture."],
                ["02", "Step the diagram", "Boxes light up as the data moves. The caption names the mechanism."],
                ["03", "Read the code", "Every step ends in a config or snippet you can run locally."],
              ].map(([n, t, b]) => (
                <div key={n} className="rounded-lg border-[1.5px] border-ink bg-card p-3 shadow-[var(--pop-sm)]">
                  <span className="text-[10px] font-bold text-rust">{n}</span>
                  <h3 className="mt-1 text-[12.5px] font-bold">{t}</h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- frameworks */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">framework index</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">The tools, and what is inside them</h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/frameworks">
              All {frameworks.length} frameworks <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((f) => (
            <Link key={f.slug} href={`/frameworks/${f.slug}`} className="group">
              <Card className="h-full p-3.5 transition-transform group-hover:-translate-y-[2px]">
                <div className="flex items-center justify-between">
                  <span className={`size-2.5 rounded-sm border border-ink ${ACCENT[f.accent]}`} />
                  <span className="text-[9px] uppercase tracking-[0.14em] text-muted">{f.category}</span>
                </div>
                <h3 className="mt-2 text-[13px] font-bold">{f.name}</h3>
                <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{f.tagline}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- practice */}
      <section className="border-y-[1.5px] border-ink bg-green/20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div className="max-w-xl">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">practice lab</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Do not just read the diagram — build it.</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              Graded exercises for IIT Madras coursework, framework internals and the tools themselves:
              starter code, graduated hints, reference solutions and a checkpoint rubric.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              ["/practice/iitm", "IITM coursework"],
              ["/practice/frameworks", "Frameworks"],
              ["/practice/internals", "Internals"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="inline-flex h-9 items-center rounded-lg border-[1.5px] border-ink bg-card px-3 text-[11.5px] font-semibold shadow-[var(--pop-sm)] hover:-translate-y-[1px]"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- cta */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="pop-card grid-paper overflow-hidden p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <Badge variant="orange">capstone</Badge>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              Wire Kafka, Flink, Iceberg and Airflow into one platform.
            </h2>
            <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">
              The final lesson is a complete reference architecture with failure modes, cost model and the
              code to run it locally. It is the exam question this whole course has been preparing you for.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/course/architecture/capstone-log-pipeline">
                  Build the capstone <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/iitm/mad">MAD at IIT Madras</Link>
              </Button>
            </div>
          </div>
          <div className="mt-6 h-[260px] lg:mt-0">
            <Diagram kind="lambda" active={["source", "batch", "speed", "serve"]} />
          </div>
        </div>
      </section>
    </div>
  );
}