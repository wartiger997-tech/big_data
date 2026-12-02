import type { Module, Lesson } from "../types";
import { foundations } from "./foundations";
import { hadoop } from "./hadoop";
import { spark } from "./spark";
import { streaming } from "./streaming";
import { storage } from "./storage";
import { ops } from "./operations";
import { architecture } from "./architecture";
import { deepdiveSteps } from "./deepdive";

export const modules: Module[] = [
  foundations,
  hadoop,
  spark,
  streaming,
  storage,
  ops,
  architecture,
];

// Append the deep-dive steps to each base lesson.
for (const mod of modules) {
  for (const lesson of mod.lessons) {
    const extra = deepdiveSteps[lesson.slug];
    if (extra?.length) lesson.steps.push(...extra);
  }
}

export const allLessons: { module: Module; lesson: Lesson; index: number }[] = modules.flatMap(
  (module) => module.lessons.map((lesson, index) => ({ module, lesson, index }))
);

export function getModule(slug: string) {
  return modules.find((m) => m.slug === slug);
}

export function getLesson(moduleSlug: string, lessonSlug: string) {
  const mod = getModule(moduleSlug);
  if (!mod) return undefined;
  const lesson = mod.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { module: mod, lesson, index: mod.lessons.indexOf(lesson) };
}

export function getAdjacent(moduleSlug: string, lessonSlug: string) {
  const flat = allLessons;
  const i = flat.findIndex((x) => x.module.slug === moduleSlug && x.lesson.slug === lessonSlug);
  return { prev: flat[i - 1], next: flat[i + 1], position: i + 1, total: flat.length };
}

export const totalLessons = allLessons.length;
export const totalSteps = allLessons.reduce((n, x) => n + x.lesson.steps.length, 0);
export const totalMinutes = allLessons.reduce((n, x) => n + x.lesson.minutes, 0);

export type { Module, Lesson };