import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getModule, modules } from "@/lib/content/bigdata";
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

export function generateStaticParams() {
  return modules.map((m) => ({ module: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string }>;
}): Promise<Metadata> {
  const { module: slug } = await params;
  const m = getModule(slug);
  return { title: m ? `Module ${m.number} — ${m.title}` : "Module", description: m?.blurb };
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  const m = getModule(slug);
  if (!m) notFound();
  const idx = modules.findIndex((x) => x.slug === slug);
  const prev = modules[idx - 1];
  const next = modules[idx + 1];
  const first = m.lessons[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/course" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> all modules
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div>
          <div className="flex items-center gap-2">
            <span className={`flex size-10 items-center justify-center rounded-lg border-[1.5px] border-ink text-[14px] font-bold ${ACCENT[m.accent]}`}>
              {m.number}
            </span>
            <Badge variant="outline">{m.lessons.length} lessons</Badge>
            <Badge variant="outline">
              {m.lessons.reduce((n, l) => n + l.minutes, 0)} min
            </Badge>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{m.title}</h1>
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted">{m.blurb}</p>

          <div className="mt-6 space-y-2">
            {m.lessons.map((l, i) => (
              <Link key={l.slug} href={`/course/${m.slug}/${l.slug}`} className="group block">
                <Card className="flex items-center gap-3 p-3 transition-transform group-hover:-translate-y-[1px]">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-card-2 text-[10.5px] font-bold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold group-hover:text-rust">{l.title}</span>
                    <span className="mt-0.5 line-clamp-1 block text-[10.5px] text-muted">{l.summary}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-[10px] text-muted sm:flex">
                    <Clock className="size-3" /> {l.minutes}m
                  </span>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-2 group-hover:text-ink" />
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-20">
          <div className="pop-card overflow-hidden p-0">
            <div className="border-b border-line bg-card-2 px-3 py-2 text-[9.5px] uppercase tracking-[0.18em] text-muted">
              preview · {first.title}
            </div>
            <div className="h-[300px]">
              <Diagram kind={first.steps[0].diagram.kind} active={first.steps[0].diagram.active} />
            </div>
          </div>
          <Button asChild className="mt-3 w-full" size="lg">
            <Link href={`/course/${m.slug}/${first.slug}`}>
              Start module <ArrowRight />
            </Link>
          </Button>

          <div className="mt-4 flex items-center justify-between gap-2">
            {prev ? (
              <Link href={`/course/${prev.slug}`} className="text-[11px] text-muted hover:text-ink">
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/course/${next.slug}`} className="text-right text-[11px] text-muted hover:text-ink">
                {next.title} →
              </Link>
            )}
          </div>

          <div className="mt-3 rounded-lg border border-line bg-card p-3">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">practice this module</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1">
              {[
                ["/practice/iitm", "IITM coursework"],
                ["/practice/frameworks", "Frameworks"],
                ["/practice/internals", "Internals"],
                ["/practice", "All exercises"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded border border-line bg-card-2 px-2 py-1 text-[10px] text-ink-2 hover:border-line-strong"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}