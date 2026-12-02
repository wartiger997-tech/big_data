import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Box, Circle, Cylinder, Database, GitBranch, Layers, MousePointer2, Palette } from "lucide-react";
import { Diagram } from "@/components/course/diagram";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  edgeTemplate,
  idleTemplate,
  nodeAnatomy,
  objectSpecs,
  templateKinds,
  toneSpecs,
} from "@/lib/content/objects";

export const metadata: Metadata = {
  title: "3D objects",
  description:
    "A field guide to the 3D objects used in every big-data diagram: rounded boxes, cylinders, spheres, database stacks, tones, edges, packets, active states and the camera.",
};

const SHAPE_ICON = {
  box: Box,
  cylinder: Cylinder,
  sphere: Circle,
  db: Database,
} as const;

export default function ObjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/lab" className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
        <ArrowLeft className="size-3" /> 3d lab
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="green">field guide</Badge>
        <Badge variant="outline">4 primitives</Badge>
        <Badge variant="outline">6 tones</Badge>
        <Badge variant="outline">11 templates</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">The 3D object system</h1>
      <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-muted">
        Every figure in this course is assembled from four primitives, six tones and two edge behaviours.
        The rules are deliberately small so a reader can decode an unfamiliar diagram in seconds:{" "}
        <b className="text-ink">shape = role</b>, <b className="text-ink">tone = family</b>,{" "}
        <b className="text-ink">light = active step</b>, <b className="text-ink">moving dot = data in flight</b>.
      </p>

      {/* anatomy */}
      <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="pop-card h-[300px] overflow-hidden p-0">
          <Diagram kind="graph" active={["box"]} template={objectSpecs[0].template} />
        </div>
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">anatomy of a node</h2>
          <div className="mt-2 divide-y divide-line">
            {nodeAnatomy.map(([part, desc]) => (
              <div key={part} className="flex gap-3 py-2">
                <span className="w-20 shrink-0 text-[11px] font-bold text-rust">{part}</span>
                <span className="text-[11px] leading-relaxed text-muted">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* shapes */}
      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
          <Box className="size-3.5" /> shape library
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {objectSpecs.map((o) => {
            const Icon = SHAPE_ICON[o.shape as keyof typeof SHAPE_ICON] ?? Box;
            return (
              <Card key={o.id} className="overflow-hidden p-0">
                <div className="h-[150px] border-b border-line">
                  <Diagram kind="graph" template={o.template} />
                </div>
                <div className="p-3">
                  <h3 className="flex items-center gap-1.5 text-[12.5px] font-bold">
                    <Icon className="size-3.5" /> {o.name}
                  </h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-ink-2">{o.summary}</p>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{o.detail}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* tones */}
      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
          <Palette className="size-3.5" /> tone palette
        </h2>
        <p className="mt-2 max-w-2xl text-[11.5px] leading-relaxed text-muted">
          Tones are semantic, not decorative. Idle nodes are desaturated 55% toward paper; active nodes keep
          full saturation, scale to 1.06 and gain an ink ring. Colour is never the only signal — the ring,
          scale and label weight carry the same state.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {toneSpecs.map((t) => (
            <div key={t.tone} className="flex items-center gap-3 rounded-lg border border-line bg-card p-2.5">
              <span
                className="size-8 shrink-0 rounded-md border-[1.5px] border-ink"
                style={{ background: t.hex }}
              />
              <span className="min-w-0">
                <span className="block text-[11.5px] font-bold">{t.label}</span>
                <span className="block text-[10px] leading-snug text-muted">{t.meaning}</span>
              </span>
              <code className="ml-auto shrink-0 text-[9px] text-muted-2">{t.hex}</code>
            </div>
          ))}
        </div>
      </section>

      {/* edges */}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
            <GitBranch className="size-3.5" /> edges & packets
          </h2>
          <div className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-muted">
            <p>
              Edges are quadratic Bézier curves lifted 0.12 units at the midpoint, drawn with an ink line.
              A <b className="text-ink">dashed</b> edge means a secondary or asynchronous path (replication,
              cache fill, retry). A <b className="text-ink">solid</b> edge is the primary path.
            </p>
            <p>
              When both endpoints are active, a small ink sphere travels the curve. Its phase is offset per
              edge, so a fan-out looks like a burst rather than a single dot. The packet is decorative: the
              step text and lit nodes carry the semantics.
            </p>
          </div>
        </div>
        <div className="pop-card h-[280px] overflow-hidden p-0">
          <Diagram kind="graph" active={["a", "b"]} template={edgeTemplate} />
        </div>
      </section>

      {/* active states */}
      <section className="mt-10 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="pop-card h-[280px] overflow-hidden p-0">
          <Diagram kind="graph" active={["live"]} template={idleTemplate} />
        </div>
        <div>
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
            <MousePointer2 className="size-3.5" /> active vs idle
          </h2>
          <div className="mt-2 space-y-2 text-[11.5px] leading-relaxed text-muted">
            <p>
              <b className="text-ink">Idle</b> — colour lerped toward paper, scale 1.0, no ring, label 500
              weight on a translucent sheet.
            </p>
            <p>
              <b className="text-ink">Active</b> — full tone, scale 1.06 with a subtle sine lift, ink ring on
              the ground, label 700 weight with an offset shadow.
            </p>
            <p>
              A step with an empty <code>active</code> array lights every node, which is how the opening
              frame of a lesson establishes the whole topology before narrowing focus.
            </p>
          </div>
        </div>
      </section>

      {/* camera */}
      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
          <Layers className="size-3.5" /> camera, layout & performance
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Orthographic", "No perspective distortion, so a 128 MB block looks the same size on every node. Camera at [9, 8.5, 11], zoom 62."],
            ["Auto-fit", "drei Bounds measures the node group and fits it with a 1.35 margin, so every template is framed without manual tuning."],
            ["Labels", "DOM overlays via drei Html: crisp at any zoom, selectable text, no font download. pointerEvents:none keeps orbit smooth."],
            ["Budget", "One Canvas per figure, dpr capped at 2, 1024² shadow map, 24-point curves. Six contexts on this page is well under the browser limit."],
          ].map(([t, b]) => (
            <Card key={t} className="p-3.5">
              <h3 className="text-[12px] font-bold">{t}</h3>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{b}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* templates */}
      <section className="mt-10">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">template catalogue</h2>
        <div className="mt-3 grid gap-x-6 gap-y-0 sm:grid-cols-2">
          {templateKinds.map(([kind, desc]) => (
            <div key={kind} className="flex gap-3 border-b border-line py-2.5">
              <code className="w-24 shrink-0 text-[11px] font-bold text-rust">{kind}</code>
              <span className="text-[11px] leading-relaxed text-muted">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* code */}
      <section className="mt-10">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">define your own</h2>
        <p className="mt-2 max-w-2xl text-[11.5px] leading-relaxed text-muted">
          A template is plain data. Pass it to <code>{"<Diagram template={…} />"}</code> and the same
          renderer, labels, edges and camera apply.
        </p>
        <div className="mt-3 overflow-hidden rounded-lg border-[1.5px] border-ink bg-[#1d1b18]">
          <div className="border-b border-white/10 px-3 py-1.5 text-[9.5px] uppercase tracking-[0.16em] text-[#cfe3b2]">
            objects.ts
          </div>
          <pre className="overflow-x-auto p-3.5 text-[11.5px] leading-relaxed text-[#f2e9db]">
            <code>{`const template: DiagramTemplate = {
  kind: "graph",                       // metadata only
  title: "My pipeline",
  nodes: [
    { id: "src", label: "Source", pos: [-3, 0, 0],
      shape: "cylinder", tone: "blue" },
    { id: "db",  label: "Warehouse", pos: [3, 0, 0],
      shape: "db", tone: "violet" },
  ],
  edges: [{ from: "src", to: "db", label: "rows" }],
};

<Diagram kind="graph" template={template} active={["src", "db"]} />`}</code>
          </pre>
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-ink bg-green/30 p-4">
        <p className="text-[12px] text-ink-2">
          Want to see the objects in motion? Every lesson step is a live example.
        </p>
        <div className="flex gap-2">
          <Link
            href="/lab"
            className="inline-flex h-9 items-center gap-1 rounded-lg border-[1.5px] border-ink bg-card px-3 text-[11.5px] font-semibold shadow-[var(--pop-sm)]"
          >
            open the lab <ArrowRight className="size-3" />
          </Link>
          <Link
            href="/course/foundations/distributed-primer"
            className="inline-flex h-9 items-center gap-1 rounded-lg border-[1.5px] border-ink bg-ink px-3 text-[11.5px] font-semibold text-paper shadow-[var(--pop-sm)]"
          >
            see a lesson
          </Link>
        </div>
      </div>
    </div>
  );
}