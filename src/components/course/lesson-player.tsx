"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Code2, Maximize2, Pause, Play, RotateCcw, X } from "lucide-react";
import type { Lesson, LessonStep } from "@/lib/content/types";
import { Diagram } from "./diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function CodeBlock({ code }: { code: NonNullable<LessonStep["code"]> }) {
  return (
    <div className="overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#cfe3b2]">
          <Code2 className="size-3" /> {code.label ?? code.lang}
        </span>
        <span className="text-[10px] text-white/40">{code.lang}</span>
      </div>
      <pre className="overflow-x-auto p-3 text-[11.5px] leading-relaxed text-[#f2e9db]">
        <code>{code.source}</code>
      </pre>
    </div>
  );
}

function Callout({ kind, text }: { kind: "tip" | "insight" | "warn"; text: string }) {
  const styles = {
    tip: "border-green-3 bg-green/40",
    insight: "border-blue bg-blue/30",
    warn: "border-rust bg-rose/50",
  }[kind];
  const label = { tip: "tip", insight: "insight", warn: "careful" }[kind];
  return (
    <div className={cn("rounded-lg border-[1.5px] border-l-4 px-3 py-2 text-[12px] leading-relaxed", styles)}>
      <span className="mr-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] opacity-70">{label}</span>
      <span dangerouslySetInnerHTML={{ __html: text }} />
    </div>
  );
}

export function LessonPlayer({ lesson, moduleTitle }: { lesson: Lesson; moduleTitle: string }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [full, setFull] = useState(false);
  const total = lesson.steps.length;
  const current = lesson.steps[step];

  const go = useCallback(
    (dir: number) => setStep((s) => Math.min(total - 1, Math.max(0, s + dir))),
    [total]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key.toLowerCase() === "r") setStep(0);
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    if (!playing || step >= total - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 6500);
    return () => clearTimeout(t);
  }, [playing, step, total]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{moduleTitle}</Badge>
          <span className="text-[11px] text-muted">
            step <b className="text-ink">{step + 1}</b> / {total}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" onClick={() => setStep(0)} title="Replay (R)" aria-label="Replay">
            <RotateCcw />
          </Button>
          <Button
            variant={playing ? "green" : "outline"}
            size="sm"
            onClick={() => setPlaying((p) => !p)}
            title="Play / pause (Space)"
          >
            {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Auto"}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setFull(true)} title="Full screen" aria-label="Full screen">
            <Maximize2 />
          </Button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full border border-line bg-card-2">
        <div
          className="h-full bg-green-3 transition-[width] duration-500"
          style={{ width: `${((step + 1) / total) * 100}%` }}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.05fr_1fr]">
        <div className="pop-card relative h-[340px] overflow-hidden p-0 sm:h-[400px]">
          <div className="absolute left-3 top-3 z-10 rounded-md border border-ink/20 bg-sheet/90 px-2 py-1 text-[9.5px] uppercase tracking-[0.16em] text-muted">
            3d · drag to orbit
          </div>
          <Diagram kind={current.diagram.kind} active={current.diagram.active} labels={current.diagram.labels} />
          {current.diagram.caption && (
            <div className="pointer-events-none absolute bottom-2 left-3 right-3 text-[10px] text-muted">
              {current.diagram.caption}
            </div>
          )}
        </div>

        <div className="pop-card flex flex-col p-4">
          <div key={step} className="animate-rise flex-1 space-y-3">
            <h3 className="text-[15px] font-bold leading-snug">{current.title}</h3>
            <div
              className="prose-course text-[12.5px] text-ink-2"
              dangerouslySetInnerHTML={{ __html: current.body }}
            />
            {current.changes && (
              <div className="flex flex-wrap gap-1.5">
                {current.changes.map((c) => (
                  <span
                    key={c}
                    className="rounded border border-line bg-card-2 px-1.5 py-0.5 text-[10px] text-muted"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
            {current.callout && <Callout kind={current.callout.kind} text={current.callout.text} />}
            {current.code && <CodeBlock code={current.code} />}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <Button variant="outline" size="sm" onClick={() => go(-1)} disabled={step === 0}>
              <ArrowLeft /> Back
            </Button>
            <div className="flex gap-1">
              {lesson.steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setStep(i)}
                  aria-label={`Go to step ${i + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === step ? "w-5 bg-ink" : "w-1.5 bg-line-strong hover:bg-muted"
                  )}
                />
              ))}
            </div>
            {step === total - 1 ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-green-3">
                <Check className="size-3.5" /> done
              </span>
            ) : (
              <Button variant="default" size="sm" onClick={() => go(1)}>
                Next <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      </div>

      {full && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper p-3 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted">{moduleTitle}</p>
              <h2 className="text-lg font-bold">{current.title}</h2>
            </div>
            <Button variant="outline" size="icon" onClick={() => setFull(false)} aria-label="Close">
              <X />
            </Button>
          </div>
          <div className="grid flex-1 gap-3 overflow-auto lg:grid-cols-2">
            <div className="pop-card min-h-[420px] overflow-hidden">
              <Diagram kind={current.diagram.kind} active={current.diagram.active} labels={current.diagram.labels} />
            </div>
            <div className="pop-card space-y-3 overflow-auto p-5">
              <div
                className="prose-course text-sm text-ink-2"
                dangerouslySetInnerHTML={{ __html: current.body }}
              />
              {current.callout && <Callout kind={current.callout.kind} text={current.callout.text} />}
              {current.code && <CodeBlock code={current.code} />}
              <div className="flex justify-between pt-2">
                <Button variant="outline" size="sm" onClick={() => go(-1)} disabled={step === 0}>
                  <ArrowLeft /> Back
                </Button>
                <Button size="sm" onClick={() => go(1)} disabled={step === total - 1}>
                  Next <ArrowRight />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}