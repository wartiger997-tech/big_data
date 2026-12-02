"use client";

import { useMemo, useState } from "react";
import { Box, RotateCcw } from "lucide-react";
import { TEMPLATES } from "@/lib/content/diagrams";
import type { DiagramKind } from "@/lib/content/types";
import { Diagram } from "@/components/course/diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const KINDS: DiagramKind[] = [
  "request",
  "pipeline",
  "cluster",
  "stream",
  "table",
  "consensus",
  "cache",
  "warehouse",
  "lambda",
  "graph",
  "edge",
];

export function Lab() {
  const [kind, setKind] = useState<DiagramKind>("request");
  const [active, setActive] = useState<string[]>([]);
  const tpl = TEMPLATES[kind];

  const toggle = (id: string) =>
    setActive((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const shown = useMemo(() => (active.length ? active : tpl.nodes.map((n) => n.id)), [active, tpl]);

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <div className="space-y-3">
        <div className="pop-card p-3">
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">templates</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {KINDS.map((k) => (
              <button
                key={k}
                onClick={() => {
                  setKind(k);
                  setActive([]);
                }}
                className={cn(
                  "rounded-md border px-2 py-1.5 text-left text-[10.5px] font-medium capitalize transition-colors",
                  kind === k
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-card text-ink-2 hover:border-line-strong"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="pop-card p-3">
          <div className="flex items-center justify-between">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">nodes</p>
            <button
              onClick={() => setActive([])}
              className="inline-flex items-center gap-1 text-[9.5px] text-muted hover:text-ink"
            >
              <RotateCcw className="size-3" /> all
            </button>
          </div>
          <div className="mt-2 space-y-1">
            {tpl.nodes.map((n) => {
              const on = shown.includes(n.id);
              return (
                <button
                  key={n.id}
                  onClick={() => toggle(n.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded border px-2 py-1.5 text-left text-[10.5px] transition-colors",
                    on ? "border-ink/30 bg-green/40 text-ink" : "border-line bg-card text-muted hover:border-line-strong"
                  )}
                >
                  <span className={cn("size-2 rounded-sm border border-ink/40", on ? "bg-green-3" : "bg-card-2")} />
                  <span className="min-w-0 flex-1 truncate">{n.label}</span>
                  {n.sub && <span className="shrink-0 text-[8.5px] opacity-60">{n.sub}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-card p-3 text-[10px] leading-relaxed text-muted">
          <Box className="mb-1 size-3.5" />
          Drag to orbit, scroll to zoom. Toggle nodes to isolate a stage. Every template here is the same
          renderer used inside the lessons.
        </div>
      </div>

      <div className="pop-card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-card-2 px-3 py-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{kind}</Badge>
            <span className="text-[10px] text-muted">{tpl.title}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setActive([])}>
            <RotateCcw /> reset
          </Button>
        </div>
        <div className="h-[440px] sm:h-[520px]">
          <Diagram kind={kind} active={shown} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-[10px] text-muted">
          <span>{tpl.nodes.length} nodes · {tpl.edges.length} edges</span>
          <span>active: {shown.length}</span>
        </div>
      </div>
    </div>
  );
}