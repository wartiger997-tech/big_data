import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Layers } from "lucide-react";
import { frameworks } from "@/lib/content/frameworks";
import { Diagram } from "@/components/course/diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function generateStaticParams() {
  return frameworks.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const f = frameworks.find((x) => x.slug === slug);
  return { title: f?.name ?? "Framework", description: f?.summary };
}

const ACCENT: Record<string, string> = {
  green: "bg-green",
  orange: "bg-orange",
  blue: "bg-blue",
  violet: "bg-violet",
  rose: "bg-rose",
  mint: "bg-mint",
};

export default async function FrameworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = frameworks.find((x) => x.slug === slug);
  if (!f) notFound();
  const idx = frameworks.findIndex((x) => x.slug === slug);
  const prev = frameworks[idx - 1];
  const next = frameworks[idx + 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/frameworks" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> framework index
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex size-10 items-center justify-center rounded-lg border-[1.5px] border-ink text-[12px] font-bold ${ACCENT[f.accent]}`}>
              {f.name.slice(0, 2).toUpperCase()}
            </span>
            <Badge variant="outline">{f.category}</Badge>
            <span className="text-[10.5px] uppercase tracking-[0.1em] text-muted">{f.tagline}</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{f.name}</h1>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{f.summary}</p>

          <h2 className="mt-7 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            <Layers className="size-3.5" /> internals
          </h2>
          <div className="mt-2 space-y-2">
            {f.internals.map((part, i) => (
              <Card key={part.title} className="p-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded border border-line bg-card-2 text-[10px] font-bold">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[12.5px] font-bold">{part.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{part.body}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {f.failureModes && f.failureModes.length > 0 && (
            <>
              <h2 className="mt-7 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                failure modes
              </h2>
              <div className="mt-2 space-y-2">
                {f.failureModes.map((m) => (
                  <div key={m.title} className="rounded-lg border border-rust/40 border-l-4 bg-rose/30 px-3 py-2">
                    <h3 className="text-[12px] font-bold">{m.title}</h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{m.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 className="mt-7 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">run it</h2>
          <div className="mt-2 overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
              <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#cfe3b2]">{f.code.label ?? f.code.lang}</span>
              <span className="text-[9.5px] text-white/40">{f.code.lang}</span>
            </div>
            <pre className="overflow-x-auto p-3.5 text-[11.5px] leading-relaxed text-[#f2e9db]">
              <code>{f.code.source}</code>
            </pre>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.14em] text-muted">used by</span>
            {f.usedBy.map((u) => (
              <span key={u} className="rounded border border-line bg-card-2 px-1.5 py-0.5 text-[10px] text-ink-2">
                {u}
              </span>
            ))}
          </div>

          <a
            href={f.docs}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-[11.5px] font-semibold text-rust hover:underline"
          >
            official documentation <ExternalLink className="size-3" />
          </a>
        </div>

        <div className="lg:sticky lg:top-20">
          <div className="pop-card overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-line bg-card-2 px-3 py-2">
              <span className="text-[9.5px] uppercase tracking-[0.18em] text-muted">3d architecture</span>
              <span className="text-[9.5px] text-muted">drag to orbit</span>
            </div>
            <div className="h-[360px]">
              <Diagram kind={f.diagram.kind} active={f.diagram.active} labels={f.diagram.labels} />
            </div>
            {f.diagram.caption && (
              <div className="border-t border-line px-3 py-2 text-[10px] text-muted">{f.diagram.caption}</div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            {prev ? (
              <Link href={`/frameworks/${prev.slug}`} className="text-[11px] text-muted hover:text-ink">
                ← {prev.name}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/frameworks/${next.slug}`} className="text-right text-[11px] text-muted hover:text-ink">
                {next.name} →
              </Link>
            )}
          </div>

          <Button asChild variant="outline" className="mt-3 w-full" size="sm">
            <Link href="/lab">compare diagrams in the 3D lab <ArrowRight className="size-3" /></Link>
          </Button>
        </div>
      </div>
    </div>
  );
}