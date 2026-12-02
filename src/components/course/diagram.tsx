"use client";

import dynamic from "next/dynamic";
import type { DiagramKind } from "@/lib/content/types";
import type { DiagramTemplate } from "@/lib/content/diagrams";

const DiagramScene = dynamic(() => import("../three/diagram-scene"), {
  ssr: false,
  loading: () => (
    <div className="grid-paper flex h-full min-h-[260px] w-full items-center justify-center rounded-lg border border-line bg-sheet">
      <span className="text-[11px] uppercase tracking-[0.2em] text-muted">building 3d scene…</span>
    </div>
  ),
});

export function Diagram({
  kind,
  active,
  labels,
  className,
  template,
}: {
  kind: DiagramKind;
  active?: string[];
  labels?: Record<string, string>;
  className?: string;
  template?: DiagramTemplate;
}) {
  return (
    <DiagramScene
      kind={kind}
      active={active}
      labels={labels}
      className={className}
      template={template}
    />
  );
}