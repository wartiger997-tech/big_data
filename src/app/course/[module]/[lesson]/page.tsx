import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lightbulb } from "lucide-react";
import { allLessons, getAdjacent, getLesson, modules } from "@/lib/content/bigdata";
import { LessonPlayer } from "@/components/course/lesson-player";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function generateStaticParams() {
  return allLessons.map(({ module, lesson }) => ({
    module: module.slug,
    lesson: lesson.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}): Promise<Metadata> {
  const { module, lesson } = await params;
  const found = getLesson(module, lesson);
  if (!found) return { title: "Lesson" };
  return { title: found.lesson.title, description: found.lesson.summary };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}) {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const found = getLesson(moduleSlug, lessonSlug);
  if (!found) notFound();
  const { module, lesson } = found;
  const { prev, next, position, total } = getAdjacent(moduleSlug, lessonSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted">
        <Link href="/course" className="hover:text-ink">course</Link>
        <span>/</span>
        <Link href={`/course/${module.slug}`} className="hover:text-ink">{module.title}</Link>
        <span>/</span>
        <span className="text-ink">{lesson.title}</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_260px] lg:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">lesson {position} / {total}</Badge>
            <Badge variant="outline">
              <Clock className="size-3" /> {lesson.minutes} min
            </Badge>
            {lesson.tags.map((t) => (
              <Badge key={t} variant="default">{t}</Badge>
            ))}
          </div>
          <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight sm:text-[32px]">
            {lesson.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">{lesson.summary}</p>

          <div className="mt-5">
            <LessonPlayer key={lesson.slug} lesson={lesson} moduleTitle={`module ${module.number} · ${module.title}`} />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Card className="p-4">
              <h2 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                <Lightbulb className="size-3.5 text-green-3" /> takeaway
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-2">{lesson.takeaway}</p>
            </Card>
            <Card className="p-4">
              <h2 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                <CheckCircle2 className="size-3.5 text-green-3" /> you can now
              </h2>
              <ul className="mt-2 space-y-1.5">
                {lesson.objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-[11.5px] leading-snug text-ink-2">
                    <span className="mt-1 size-1 shrink-0 rounded-full bg-green-3" />
                    {o}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {lesson.code && (
            <Card className="mt-3 overflow-hidden p-0">
              <div className="border-b border-line bg-card-2 px-3 py-2 text-[9.5px] uppercase tracking-[0.16em] text-muted">
                run it · {lesson.code.label ?? lesson.code.lang}
              </div>
              <pre className="overflow-x-auto bg-[#1d1b18] p-4 text-[11.5px] leading-relaxed text-[#f2e9db]">
                <code>{lesson.code.source}</code>
              </pre>
            </Card>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            {prev ? (
              <Link
                href={`/course/${prev.module.slug}/${prev.lesson.slug}`}
                className="group flex min-w-0 items-center gap-2"
              >
                <ArrowLeft className="size-4 shrink-0 text-muted group-hover:text-ink" />
                <span className="min-w-0">
                  <span className="block text-[9.5px] uppercase tracking-[0.14em] text-muted">previous</span>
                  <span className="block truncate text-[12px] font-semibold group-hover:text-rust">
                    {prev.lesson.title}
                  </span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/course/${next.module.slug}/${next.lesson.slug}`}
                className="group flex min-w-0 items-center gap-2 text-right"
              >
                <span className="min-w-0">
                  <span className="block text-[9.5px] uppercase tracking-[0.14em] text-muted">next</span>
                  <span className="block truncate text-[12px] font-semibold group-hover:text-rust">
                    {next.lesson.title}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted group-hover:text-ink" />
              </Link>
            ) : (
              <Button asChild size="sm">
                <Link href="/lab">keep exploring in the 3D lab</Link>
              </Button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-20">
          <Card className="p-3">
            <p className="px-1 text-[9.5px] uppercase tracking-[0.16em] text-muted">
              module {module.number}
            </p>
            <h2 className="px-1 text-[13px] font-bold">{module.title}</h2>
            <div className="mt-2 space-y-0.5">
              {module.lessons.map((l, i) => {
                const active = l.slug === lesson.slug;
                return (
                  <Link
                    key={l.slug}
                    href={`/course/${module.slug}/${l.slug}`}
                    className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] ${
                      active ? "bg-ink font-semibold text-paper" : "text-muted hover:bg-card-2 hover:text-ink"
                    }`}
                  >
                    <span className="w-4 text-[9px] opacity-60">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1 truncate">{l.title}</span>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card className="mt-3 p-3">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">practice</p>
            <div className="mt-1.5 space-y-0.5">
              {[
                ["/practice", "All exercises"],
                ["/practice/iitm", "IITM coursework"],
                ["/practice/frameworks", "Frameworks"],
                ["/practice/internals", "Internals"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between rounded px-2 py-1 text-[10.5px] text-muted hover:bg-card-2 hover:text-ink"
                >
                  <span className="truncate">{label}</span>
                  <ArrowRight className="size-3 shrink-0" />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="mt-3 p-3">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-muted">all modules</p>
            <div className="mt-1.5 space-y-0.5">
              {modules.map((m) => (
                <Link
                  key={m.slug}
                  href={`/course/${m.slug}`}
                  className={`flex items-center gap-2 rounded px-2 py-1 text-[10.5px] ${
                    m.slug === module.slug ? "font-semibold text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  <span className="text-[9px] opacity-60">{m.number}</span>
                  <span className="truncate">{m.title}</span>
                </Link>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}