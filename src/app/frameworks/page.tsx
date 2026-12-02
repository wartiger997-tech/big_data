import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { frameworks } from "@/lib/content/frameworks";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Frameworks",
  description:
    "Every big-data framework in the course — Hadoop, Spark, Kafka, Flink, Hive, HBase, Cassandra, Iceberg, Trino, Airflow, Docker, Kubernetes and more — with internals and code.",
};

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

const CATEGORIES = ["Batch", "Stream", "Storage", "Query", "Orchestration", "Runtime"] as const;

export default function FrameworksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">reference</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Framework index</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
        {frameworks.length} frameworks, each with a 3D architecture figure, the internal components that
        matter, and a runnable snippet. Use this as the lookup layer beneath the course.
      </p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => {
          const count = frameworks.filter((f) => f.category === c).length;
          if (!count) return null;
          return (
            <a
              key={c}
              href={`#${c.toLowerCase()}`}
              className="rounded-md border border-line bg-card px-2.5 py-1 text-[10.5px] text-ink-2 hover:border-line-strong"
            >
              {c} <span className="text-muted-2">{count}</span>
            </a>
          );
        })}
      </div>

      <div className="mt-8 space-y-8">
        {CATEGORIES.map((cat) => {
          const list = frameworks.filter((f) => f.category === cat);
          if (!list.length) return null;
          return (
            <section key={cat} id={cat.toLowerCase()} className="scroll-mt-20">
              <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                {cat}
                <span className="h-px flex-1 bg-line" />
                <span className="text-muted-2">{list.length}</span>
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((f) => (
                  <Link key={f.slug} href={`/frameworks/${f.slug}`} className="group">
                    <Card className="flex h-full flex-col p-4 transition-transform group-hover:-translate-y-[2px] group-hover:shadow-[2.5px_4px_0_var(--ink)]">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`flex size-8 items-center justify-center rounded-md border-[1.5px] border-ink text-[11px] font-bold ${ACCENT[f.accent]}`}>
                          {f.name.slice(0, 2).toUpperCase()}
                        </span>
                        <Badge variant="outline">{f.category}</Badge>
                      </div>
                      <h3 className="mt-3 text-[14px] font-bold group-hover:text-rust">{f.name}</h3>
                      <p className="mt-1 text-[10.5px] uppercase tracking-[0.08em] text-muted">{f.tagline}</p>
                      <p className="mt-2 line-clamp-3 flex-1 text-[11px] leading-relaxed text-muted">{f.summary}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rust">
                        internals & code <ArrowRight className="size-3" />
                      </span>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-10 rounded-xl border border-line bg-card p-4 text-[11.5px] text-muted">
        Looking for the original docs?{" "}
        <a href="https://kafka.apache.org/documentation/" className="text-ink underline decoration-green-3 decoration-2 underline-offset-2">
          Kafka
        </a>
        ,{" "}
        <a href="https://spark.apache.org/docs/latest/" className="text-ink underline decoration-green-3 decoration-2 underline-offset-2">
          Spark
        </a>
        ,{" "}
        <a href="https://iceberg.apache.org/docs/latest/" className="text-ink underline decoration-green-3 decoration-2 underline-offset-2">
          Iceberg
        </a>{" "}
        and{" "}
        <a href="https://kubernetes.io/docs/home/" className="text-ink underline decoration-green-3 decoration-2 underline-offset-2">
          Kubernetes
        </a>{" "}
        all have excellent official documentation. This site is a guided tour, not a replacement.
        <ExternalLink className="ml-1 inline size-3" />
      </div>
    </div>
  );
}