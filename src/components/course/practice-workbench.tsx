"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, Eye, EyeOff, Lightbulb, RotateCcw } from "lucide-react";
import type { Exercise } from "@/lib/content/practice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PracticeWorkbench({ exercise }: { exercise: Exercise }) {
  const [showSolution, setShowSolution] = useState(false);
  const [openHint, setOpenHint] = useState<number | null>(null);
  const [checked, setChecked] = useState<boolean[]>(exercise.checkpoints.map(() => false));
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };

  const done = checked.filter(Boolean).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="min-w-0 space-y-3">
        <div className="pop-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={exercise.level === "challenge" ? "rust" : exercise.level === "core" ? "green" : "outline"}>
              {exercise.level}
            </Badge>
            <Badge variant="outline">{exercise.minutes} min</Badge>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-2">{exercise.prompt}</p>
        </div>

        <div className="overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
            <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#cfe3b2]">starter</span>
            <button
              onClick={() => copy(exercise.starter, "starter")}
              className="inline-flex items-center gap-1 text-[9.5px] text-white/50 hover:text-white"
            >
              {copied === "starter" ? <Check className="size-3" /> : <Copy className="size-3" />}
              {copied === "starter" ? "copied" : "copy"}
            </button>
          </div>
          <pre className="overflow-x-auto p-3.5 text-[11.5px] leading-relaxed text-[#f2e9db]">
            <code>{exercise.starter}</code>
          </pre>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSolution((s) => !s)}>
            {showSolution ? <EyeOff /> : <Eye />} {showSolution ? "hide solution" : "reveal solution"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setChecked(exercise.checkpoints.map(() => false));
              setShowSolution(false);
              setOpenHint(null);
            }}
          >
            <RotateCcw /> reset
          </Button>
        </div>

        {showSolution && (
          <div className="animate-rise overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
              <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#cfe3b2]">reference solution</span>
              <button
                onClick={() => copy(exercise.solution, "solution")}
                className="inline-flex items-center gap-1 text-[9.5px] text-white/50 hover:text-white"
              >
                {copied === "solution" ? <Check className="size-3" /> : <Copy className="size-3" />}
                {copied === "solution" ? "copied" : "copy"}
              </button>
            </div>
            <pre className="overflow-x-auto p-3.5 text-[11.5px] leading-relaxed text-[#f2e9db]">
              <code>{exercise.solution}</code>
            </pre>
          </div>
        )}
      </div>

      <aside className="space-y-3 lg:sticky lg:top-20">
        <div className="pop-card p-3">
          <p className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.16em] text-muted">
            <Lightbulb className="size-3.5 text-orange" /> hints
          </p>
          <div className="mt-2 space-y-1">
            {exercise.hints.map((h, i) => (
              <div key={i} className="rounded border border-line bg-card-2">
                <button
                  onClick={() => setOpenHint(openHint === i ? null : i)}
                  className="flex w-full items-center justify-between px-2 py-1.5 text-left text-[10.5px] font-medium"
                >
                  hint {i + 1}
                  <ChevronDown className={cn("size-3 transition-transform", openHint === i && "rotate-180")} />
                </button>
                {openHint === i && (
                  <p className="animate-rise border-t border-line px-2 py-1.5 text-[10.5px] leading-relaxed text-muted">
                    {h}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="pop-card p-3">
          <div className="flex items-center justify-between">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">checkpoints</p>
            <span className="text-[9.5px] text-muted">
              {done}/{checked.length}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full border border-line bg-card-2">
            <div
              className="h-full bg-green-3 transition-[width]"
              style={{ width: `${(done / checked.length) * 100}%` }}
            />
          </div>
          <div className="mt-2 space-y-1">
            {exercise.checkpoints.map((c, i) => (
              <button
                key={c}
                onClick={() => setChecked((prev) => prev.map((v, j) => (j === i ? !v : v)))}
                className="flex w-full items-start gap-2 rounded px-1 py-1 text-left text-[10.5px] leading-snug hover:bg-card-2"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded border",
                    checked[i] ? "border-ink bg-green-2" : "border-line-strong bg-card"
                  )}
                >
                  {checked[i] && <Check className="size-2.5" />}
                </span>
                <span className={checked[i] ? "text-muted line-through" : "text-ink-2"}>{c}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-card p-3 text-[10px] leading-relaxed text-muted">
          Work the problem before revealing the solution. The checkpoints are the grading rubric — if you can
          tick all of them, you understand the mechanism, not just the syntax.
        </div>
      </aside>
    </div>
  );
}