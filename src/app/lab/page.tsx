import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Boxes } from "lucide-react";
import { Lab } from "@/components/course/lab";

export const metadata: Metadata = {
  title: "3D Lab",
  description:
    "An interactive 3D playground for every big-data architecture in the course: request paths, clusters, streams, tables, consensus, caches, lakehouses and edge deployments.",
};

export default function LabPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">playground</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">3D lab</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
        Eleven reusable architecture templates, one renderer. Pick a template, toggle nodes, and orbit the
        scene — the same components power every lesson diagram.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2">
        <p className="text-[11px] text-muted">
          New here? The field guide explains every shape, tone, edge and active state.
        </p>
        <Link
          href="/lab/objects"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-rust hover:underline"
        >
          <Boxes className="size-3.5" /> 3d object reference <ArrowRight className="size-3" />
        </Link>
      </div>

      <div className="mt-4">
        <Lab />
      </div>
    </div>
  );
}