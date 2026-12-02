import type { Module } from "../types";

export const architecture: Module = {
  slug: "architecture",
  number: "07",
  title: "Architecture at Scale",
  blurb:
    "Lambda and Kappa, cost as a first-class constraint, and a capstone that wires Kafka, Flink, Iceberg and Airflow into one working platform.",
  accent: "rose",
  lessons: [
    {
      slug: "lambda-kappa",
      title: "Lambda vs Kappa",
      summary:
        "Two layers or one? Lambda keeps a batch and a speed layer; Kappa reprocesses by replaying the log. The choice is about operational complexity, not features.",
      minutes: 7,
      accent: "violet",
      tags: ["Lambda", "Kappa", "reprocessing"],
      objectives: [
        "Draw the Lambda and Kappa architectures",
        "Explain reprocessing by replay",
        "Choose based on team size and latency needs",
      ],
      steps: [
        {
          title: "Lambda: two code paths",
          body:
            "The <span class=\"term\">batch layer</span> recomputes the full history into a serving view; the <b>speed layer</b> covers the last few hours with approximate results. The serving layer merges them. Correct, but every query is implemented twice — and the two can disagree.",
          diagram: { kind: "lambda", active: ["batch", "speed", "serve"], caption: "Batch + speed → serving." },
          changes: ["2 codebases", "merge at read"],
          callout: {
            kind: "warn",
            text: "The classic Lambda failure is not latency — it is the batch and speed layers disagreeing by 0.5%.",
          },
        },
        {
          title: "Kappa: one code path, replay",
          body:
            "<span class=\"term\">Kappa</span> keeps a single streaming job and reprocesses by starting a new job from offset 0 (or a new topic). No second codebase. The cost is that reprocessing a year of data is a year of log replay — so retention and throughput must be sized for it.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "New job, offset 0." },
          changes: ["1 codebase", "replay to reprocess"],
          code: {
            lang: "bash",
            label: "replay a topic",
            source:
              "# start a fresh job from the beginning of the log\nbin/flink run -c com.acme.Rebuild \\\n  --source.topic events \\\n  --source.startingOffsets earliest \\\n  --sink.path s3://lake/gold/events_v2 \\\n  rebuild.jar",
          },
        },
        {
          title: "The hybrid most teams run",
          body:
            "Kafka as the log, Flink for the live path, Spark for backfills and a lakehouse for the serving layer. This is “Kappa with a batch escape hatch”: one source of truth, two engines, one table format.",
          diagram: { kind: "lambda", active: ["source", "speed", "serve", "query"], caption: "One log, two engines, one table." },
          changes: ["Kafka = log", "Iceberg = serving"],
        },
        {
          title: "Choose by team, not by purity",
          body:
            "Two small teams and a strict audit requirement → Lambda's explicit batch layer. One platform team and a replayable log → Kappa. Most real organisations land on the hybrid because backfills are unavoidable.",
          diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Architecture follows the org chart." },
          changes: ["team size", "audit", "replay cost"],
        },
      ],
      takeaway:
        "Lambda duplicates logic, Kappa duplicates compute on replay. Pick the duplication your team can afford to operate.",
    },
    {
      slug: "cost-and-scaling",
      title: "Cost is an architecture constraint",
      summary:
        "A design that is correct but 10× over budget is not correct. Model storage, compute, network and licences before you commit.",
      minutes: 6,
      accent: "green",
      tags: ["cost", "capacity", "FinOps"],
      objectives: [
        "Estimate monthly cost from first principles",
        "Identify the dominant cost driver",
        "Apply the three biggest savings levers",
      ],
      steps: [
        {
          title: "Storage is cheap, scans are not",
          body:
            "Object storage is ~$23/TB/month; a large warehouse instance is ~$10k/month. If a dashboard scans 50 TB every 15 minutes, <b>compute dominates</b>. Partitioning, columnar formats and caching cut the scan, not the storage bill.",
          diagram: { kind: "warehouse", active: ["raw", "bronze"], caption: "Scan volume drives cost." },
          changes: ["storage ≈ 1%", "compute ≈ 80%"],
        },
        {
          title: "The back-of-envelope",
          body:
            "Multiply rows/day × bytes/row × retention × replication for storage. Multiply GB scanned/day ÷ GB/s per core × $/core-hour for compute. Add network egress for cross-region. Write the number down — it changes the design conversation.",
          diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "Model before you build." },
          changes: ["rows × bytes × retention", "scans × $/core-hr"],
          code: {
            lang: "text",
            label: "monthly estimate",
            source:
              "storage: 260 TB × 3 (RF) × $0.023 = $18/ TB-mo → ~$18k\ncompute: 40 TB/day scanned × 30 ÷ 500 MB/s/core\n         = 2,400 core-hours/day → 72k core-hr/mo\n         × $0.05 = ~$3.6k/mo (spot) … $14k (on-demand)\n\ngotcha: cross-AZ traffic at $0.01/GB in both directions",
          },
        },
        {
          title: "Three levers that always work",
          body:
            "<b>1.</b> Partition + columnar + pushdown (scan less). <b>2.</b> Right-size and autoscale (pay for what you use). <b>3.</b> Tier old data and expire snapshots (store less). Together they typically cut 50–70% without changing the architecture.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Scan less, size right, tier cold." },
          changes: ["− scan", "− idle", "− retention"],
          callout: {
            kind: "tip",
            text: "Put a cost budget alarm on the account before the first backfill. Future you will be grateful.",
          },
        },
        {
          title: "Unit economics",
          body:
            "Track <b>cost per TB scanned</b> and <b>cost per 1k queries</b>. A dashboard that costs $400/month to serve 20 users is a product problem, not an infrastructure problem. Show the number next to the latency graph.",
          diagram: { kind: "request", active: ["client", "lb"], caption: "Cost per request, not per cluster." },
          changes: ["cost / TB", "cost / query"],
        },
      ],
      takeaway:
        "Model cost before building. Scan less, size right, tier cold — and track unit economics, not just the total bill.",
    },
    {
      slug: "capstone-log-pipeline",
      title: "Capstone: a real-time log platform",
      summary:
        "Kafka → Flink → Iceberg → Trino, orchestrated by Airflow, provisioned on Kubernetes, observed with Prometheus. Every module in one diagram.",
      minutes: 12,
      accent: "blue",
      tags: ["capstone", "end-to-end", "design"],
      objectives: [
        "Connect every component in the course",
        "Make explicit consistency and failure choices",
        "Write the one-page design doc",
      ],
      steps: [
        {
          title: "Ingest",
          body:
            "Applications and Fluent Bit agents ship JSON logs to <b>Kafka</b> (RF=3, min.insync=2, 24 partitions keyed by tenant). The raw topic retains 7 days. Producers are idempotent; keys give per-tenant ordering.",
          diagram: { kind: "edge", active: ["device", "gateway", "edge"], caption: "Agents → gateway → Kafka." },
          changes: ["RF=3", "24 partitions", "7d retention"],
        },
        {
          title: "Stream",
          body:
            "A <b>Flink</b> job parses, enriches with a broadcast dimension, deduplicates on <code>event_id</code> using RocksDB state, and writes to <b>Iceberg</b> every 30 s. Checkpoints every 30 s to S3; exactly-once via the Iceberg sink.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Flink consumes and writes." },
          changes: ["RocksDB state", "30 s checkpoints"],
          code: {
            lang: "java",
            label: "flink → iceberg",
            source:
              "env.enableCheckpointing(30_000, CheckpointingMode.EXACTLY_ONCE);\n\nTable table = catalog.loadTable(Identifier.of(\"lake\", \"events\"));\n\nDataStream<Event> clean = raw\n    .map(new Parse())\n    .keyBy(e -> e.tenant)\n    .process(new Dedup());\n\nclean.sinkTo(IcebergSink.forTable(table)\n    .setUid(\"events-sink\")\n    .build());",
          },
        },
        {
          title: "Serve",
          body:
            "<b>Trino</b> queries Iceberg directly from S3 — no copy. Dashboards hit Trino with a 5-minute cache. A nightly <b>Spark</b> job compacts small files and rewrites the last 90 days into larger Parquet files.",
          diagram: { kind: "warehouse", active: ["bronze", "silver", "gold"], caption: "Bronze → silver → gold." },
          changes: ["Trino = interactive", "Spark = compaction"],
          code: {
            lang: "sql",
            label: "trino query",
            source:
              "SELECT tenant, date_trunc('hour', ts) AS hr, count(*) AS n\nFROM iceberg.lake.events\nWHERE ts >= now() - INTERVAL '24' HOUR\nGROUP BY 1, 2\nORDER BY n DESC\nLIMIT 20;",
          },
        },
        {
          title: "Orchestrate and observe",
          body:
            "<b>Airflow</b> runs the compaction DAG, a data-quality DAG (freshness, volume, nulls) and the backfill DAG. <b>Prometheus + Grafana</b> chart consumer lag, checkpoint duration, scan bytes and cost per query. Alerts page on freshness &gt; 2 h.",
          diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Scheduled maintenance + quality gates." },
          changes: ["Airflow DAGs", "Grafana + alerts"],
        },
        {
          title: "Failure modes, written down",
          body:
            "Kafka broker down → producers buffer, Flink lags, freshness alert. Flink TaskManager crash → restore from checkpoint, replay ≤30 s. Iceberg commit conflict → optimistic retry. Trino overload → queue + cache. <b>Every failure has an owner and a runbook.</b>",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Recovery is designed, not hoped for." },
          changes: ["lag alert", "checkpoint restore", "retry + runbook"],
          callout: {
            kind: "insight",
            text: "A design doc is finished when every box has a failure mode and every failure has a number to call.",
          },
        },
      ],
      takeaway:
        "Kafka is the log, Flink is the live path, Iceberg is the table, Trino is the query engine, Airflow is the clock, and Prometheus is the truth.",
      code: {
        lang: "yaml",
        label: "docker-compose (local lab)",
        source:
          "services:\n  kafka:\n    image: bitnami/kafka:3.7\n    environment:\n      KAFKA_CFG_PROCESS_ROLES: broker,controller\n      KAFKA_CFG_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093\n  flink:\n    image: flink:1.19-scala_2.12-java11\n    command: jobmanager\n  trino:\n    image: trinodb/trino:448\n  spark:\n    image: bitnami/spark:3.5\n  airflow:\n    image: apache/airflow:2.9.2",
      },
    },
  ],
};