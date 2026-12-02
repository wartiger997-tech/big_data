# big·data — an interactive 3D course

A Next.js + shadcn/ui + Three.js course on big-data engineering, reverse-engineered from the
visual language of [designed-to-scale.vercel.app](https://designed-to-scale.vercel.app/) and expanded
with the frameworks, internals and IIT Madras BS Data Science subjects.

Every lesson is a **step-through 3D diagram**: boxes light up as data moves, the caption names the
mechanism, and the step ends in the configuration or code that implements it.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node 20+ recommended. No API keys, no external services — the 3D scenes run entirely client-side.

---

## What is inside

| Route | Purpose |
| --- | --- |
| `/` | Hero with a live 3D request path, module grid, practice CTA |
| `/course` | All 7 modules, 27 lessons, ~170 animated steps |
| `/course/[module]` | Module overview with lesson list and 3D preview |
| `/course/[module]/[lesson]` | Step player: 3D scene, text, diff chips, callouts, code, keyboard controls |
| `/frameworks` | 18 frameworks grouped by Batch / Stream / Storage / Query / Orchestration |
| `/frameworks/[slug]` | 3D architecture, internals, runnable snippet, official docs |
| `/iitm` | IIT Madras BS Data Science subject map (12 subjects) |
| `/iitm/[slug]` | Syllabus, outcomes, topics, a 4–5 step 3D lesson, code and a figure |
| `/practice` | Three practice tracks with 16 exercises |
| `/practice/[track]` | Exercise list for a track |
| `/practice/[track]/[slug]` | Starter, hints, reference solution, checkpoint rubric |
| `/lab` | 11 reusable 3D architecture templates with node toggles |
| `/lab/objects` | Field guide to the 3D primitives: shapes, tones, edges, packets, camera |
| `/reference` | Commands, glossary and upstream repositories |

### Course modules

1. **Foundations** — 3Vs, distributed-systems primer, storage vs compute
2. **Hadoop & HDFS** — HDFS, MapReduce, YARN, Hive, HBase
3. **Apache Spark** — RDD/DAG/lineage, Catalyst, Structured Streaming, tuning
4. **Streaming & Messaging** — Kafka, Kafka internals, Flink, delivery semantics
5. **Storage Engines** — Cassandra, MongoDB, Redis, lakehouse (Iceberg/Delta/Hudi)
6. **Orchestration & Operations** — Airflow, provisioning from scratch, Kubernetes, observability
7. **Architecture at Scale** — Lambda/Kappa, cost, capstone log platform

### The 3D object system

Four primitives (rounded box, cylinder, sphere, database stack), six semantic tones, solid/dashed edges and animated packets. Active nodes scale, lift and gain an ink ring; idle nodes desaturate toward paper. Templates are plain data, so a custom figure is a node/edge list passed to `<Diagram template={…} />`. See `/lab/objects`.

### Practice tracks

- **IIT Madras coursework** — MAD REST API, Python streaming aggregation, DBMS normalisation,
  A/B-test design, lakehouse medallion design
- **Framework practice** — Kafka idempotent consumer, Spark skew, Flink dedupe state,
  HBase key design, Iceberg compaction
- **Framework internals** — HDFS placement, shuffle accounting, Spark lineage, Kafka ISR,
  Flink checkpoints, Iceberg metadata

IIT Madras subjects also include full step-through lessons (49 steps) using the same player.

---

## Reverse-engineering notes

The reference site is a Vite/React single-page app. Its compiled assets were inspected to extract the
design system rather than copy its content:

- **Palette** — warm paper `#f4ebe0`, sheet `#f9f2e8`, ink `#1d1b18`, line `#ddd3c5`, with green
  `#cfe3b2`, violet `#e7ddf5`, orange `#fcdcbd`, blue `#a9c5e8` accents (`src/app/globals.css`).
- **Type** — JetBrains Mono throughout, small uppercase labels with wide tracking.
- **Surfaces** — 1.5px ink borders, 12px radii, offset “pop” shadows (`1.5px 2.5px 0`), subtle
  paper dot-grid background.
- **Lesson model** — a linear list of steps, each with a title, body, change chips, callout and
  diagram state; a progress bar, step dots, autoplay and `←` `→` `Space` `R` shortcuts. This is
  reimplemented in `src/components/course/lesson-player.tsx`.
- **Diagrams** — the original uses hand-built isometric SVG scenes. Here the same visual grammar is
  rebuilt as real 3D with `@react-three/fiber`: rounded boxes, cylinders, DB icons, ink edges,
  animated packets and an orthographic orbit camera (`src/components/three/diagram-scene.tsx`).

All course text, code and exercises are original. No copy from the reference site is included.

### Content sources

The material is a synthesis of the official documentation and source of the upstream projects, plus
standard data-engineering curricula:

- Apache Hadoop, Spark, Kafka, Flink, Hive, HBase, Iceberg, Airflow, NiFi, Superset
- [DataTalksClub/data-engineering-zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp)
- [kubernetes/examples](https://github.com/kubernetes/examples)
- [docker/awesome-compose](https://github.com/docker/awesome-compose)
- [IITM BS Data Science](https://study.iitm.ac.in/) — MAD and the subject map

The IIT Madras section is an independent study companion, not an official publication. Verify the
current curriculum, credits and electives on the programme site.

---

## Architecture

```
src/
  app/
    page.tsx                    home
    course/…                    course index, module, lesson
    frameworks/…                framework index + detail
    iitm/…                      subject map + detail
    practice/…                  practice index, track, exercise
    lab/                        interactive 3D playground
    reference/                  commands, glossary, repos
  components/
    three/diagram-scene.tsx     R3F renderer (11 templates)
    course/diagram.tsx          dynamic, ssr:false wrapper
    course/lesson-player.tsx    stepper, autoplay, fullscreen, keyboard
    course/lab.tsx              template + node explorer
    course/practice-workbench.tsx
    site-header.tsx             nav, ⌘K search, theme, mobile menu
    ui/                         shadcn-style primitives
  lib/content/
    types.ts                    content model
    diagrams.ts                 node/edge templates + palette
    bigdata/                    7 modules of lessons
    frameworks.ts               18 framework profiles
    iitm.ts                     12 subjects
    practice.ts                 3 tracks / 16 exercises
```

### The 3D renderer

One generic scene consumes a template of nodes and edges:

```ts
{ kind: "cluster", nodes: [{ id, label, pos: [x,y,z], shape, tone }], edges: [{ from, to }] }
```

`Bounds` fits the camera, `Html` renders crisp DOM labels, `Line` draws ink edges, and a small
sphere animates along each live edge. Active nodes scale up, lift slightly and gain a ring. The same
component powers lessons, framework pages, subject pages and the lab.

### Design tokens

Edit `src/app/globals.css`. Light and dark themes are both defined; the header toggle persists to
`localStorage` under `bd:theme`.

---

## Deploy to Vercel

The project is a standard Next.js App Router app with no external services, no server state and no
API keys, so it deploys without configuration:

1. Push the repository to GitHub/GitLab/Bitbucket.
2. In Vercel, choose **Add New → Project** and import it.
3. Framework preset: **Next.js**. Build command `next build` (already in `vercel.json`).
4. Node **20.9+** (enforced by `package.json` `engines`).
5. Optional environment variable `NEXT_PUBLIC_SITE_URL` to set the canonical/OG base URL.
6. Deploy.

The 3D scenes are client-only (`ssr: false`) and WebGL is created in the browser; the server only
renders the surrounding page. `vercel.json` adds immutable caching for `/_next/static` and basic
security headers.

## License

Apache-2.0 (see `LICENSE`). The reference site's design language was used as inspiration only.