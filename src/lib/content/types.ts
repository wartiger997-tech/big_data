export type DiagramKind =
  | "request"
  | "pipeline"
  | "cluster"
  | "stream"
  | "table"
  | "consensus"
  | "cache"
  | "warehouse"
  | "lambda"
  | "graph"
  | "edge";

export type Accent = "green" | "violet" | "orange" | "blue" | "rose" | "mint";

export interface DiagramRef {
  kind: DiagramKind;
  /** node ids that should be lit up for this step */
  active?: string[];
  /** optional per-template label overrides, keyed by node id */
  labels?: Record<string, string>;
  caption?: string;
}

export interface CodeSample {
  lang: string;
  label?: string;
  source: string;
}

export interface LessonStep {
  title: string;
  body: string;
  diagram: DiagramRef;
  changes?: string[];
  code?: CodeSample;
  callout?: { kind: "tip" | "insight" | "warn"; text: string };
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  accent: Accent;
  tags: string[];
  objectives: string[];
  steps: LessonStep[];
  takeaway: string;
  code?: CodeSample;
}

export interface Module {
  slug: string;
  number: string;
  title: string;
  blurb: string;
  accent: Accent;
  lessons: Lesson[];
}

export interface FailureMode {
  title: string;
  body: string;
}

export interface Framework {
  slug: string;
  name: string;
  category: "Batch" | "Stream" | "Storage" | "Query" | "Orchestration" | "Runtime";
  tagline: string;
  accent: Accent;
  summary: string;
  internals: { title: string; body: string }[];
  code: CodeSample;
  diagram: DiagramRef;
  usedBy: string[];
  docs: string;
  failureModes?: FailureMode[];
}

export interface Subject {
  slug: string;
  short: string;
  name: string;
  credits: string;
  accent: Accent;
  summary: string;
  outcomes: string[];
  topics: { title: string; body: string }[];
  code: CodeSample;
  diagram: DiagramRef;
  steps?: LessonStep[];
  takeaway?: string;
}