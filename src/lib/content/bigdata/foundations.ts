import type { Module } from "../types";

export const foundations: Module = {
  slug: "foundations",
  number: "01",
  title: "Foundations",
  blurb:
    "What makes data “big”, why one machine stops being enough, and the three ideas every later framework is built on: distribution, replication and failure.",
  accent: "green",
  lessons: [
    {
      slug: "what-is-big-data",
      title: "What makes data big",
      summary:
        "Volume is the obvious axis. Velocity, variety and veracity are the ones that actually break a single-server design.",
      minutes: 7,
      accent: "green",
      tags: ["3Vs", "scale", "workloads"],
      objectives: [
        "Separate volume from velocity and variety",
        "Recognise batch, interactive and streaming workloads",
        "Estimate the order of magnitude before choosing a tool",
      ],
      steps: [
        {
          title: "It starts with a file",
          body:
            "A 2 GB CSV fits in memory on a laptop. <span class=\"term\">Pandas</span> reads it in seconds, and the whole problem is solved. Nothing here is big data — it is just data.",
          diagram: { kind: "pipeline", active: ["source"], caption: "One process, one file, one machine." },
          changes: ["1 file", "~2 GB", "1 machine"],
        },
        {
          title: "Volume: the file outgrows the disk",
          body:
            "Retain every click for five years and the same file becomes 400 TB. It no longer fits on one disk, so it must be <span class=\"term\">split into blocks</span> and spread over many machines. The unit of work changes from “file” to “block”.",
          diagram: { kind: "cluster", active: ["client", "nn", "dn1", "dn2"], caption: "Blocks are placed on different DataNodes." },
          changes: ["+ 1,000× data", "~400 TB", "N machines"],
          callout: {
            kind: "insight",
            text: "The first design decision is not a framework — it is the block size and the replication factor.",
          },
        },
        {
          title: "Velocity: the file never stops growing",
          body:
            "A payments processor sees 80,000 events per second. A batch job that runs at midnight is already stale. Now the constraint is <span class=\"term\">latency</span>, and the architecture needs an append-only log that consumers can tail.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Producers append; consumers keep an offset." },
          changes: ["80k events/s", "p99 < 1 s", "never-ending input"],
        },
        {
          title: "Variety: the schema is a suggestion",
          body:
            "Logs are JSON, clicks are Avro, invoices are PDF, sensor readings are protobuf. A relational table forces one schema on all of them. Big-data storage therefore keeps raw bytes first and applies <span class=\"term\">schema-on-read</span> later.",
          diagram: { kind: "warehouse", active: ["raw", "bronze"], caption: "Land raw, then conform in layers." },
          changes: ["+ nested JSON", "+ binary", "schema-on-read"],
          callout: {
            kind: "tip",
            text: "Veracity and value complete the classic 5Vs: messy data and unclear business value are the two most common reasons projects fail.",
          },
        },
        {
          title: "Pick the workload, then the tool",
          body:
            "Batch (nightly aggregates) wants throughput. Interactive (dashboards) wants seconds. Streaming wants milliseconds and replay. <b>No single engine is best at all three</b> — which is why the rest of this course is a tour of specialists.",
          diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Throughput-oriented batch path." },
          changes: ["batch → Spark", "interactive → Trino", "stream → Kafka + Flink"],
          code: {
            lang: "python",
            label: "size the problem first",
            source:
              "events_per_day = 80_000 * 86_400          # ~6.9B rows/day\nrow_bytes     = 420\nraw_per_day   = events_per_day * row_bytes / 1e12  # ~2.9 TB/day\n\nprint(f'{raw_per_day:.1f} TB/day → 90d = {raw_per_day*90:.0f} TB')",
          },
        },
      ],
      takeaway:
        "Big data is not a size, it is a mismatch between the data and the machine. Name the mismatch — volume, velocity, variety — and the architecture follows.",
      code: {
        lang: "bash",
        label: "back-of-envelope",
        source: "# 6.9B events/day × 420 B ≈ 2.9 TB/day\n# 90-day retention ≈ 260 TB raw, ~3× with replication\n# → 780 TB usable → 60 × 16 TB DataNodes",
      },
    },
    {
      slug: "distributed-primer",
      title: "Distributed systems in one page",
      summary:
        "Every framework in this course is a distributed system wearing a costume. Learn the four primitives and the costumes become obvious.",
      minutes: 8,
      accent: "blue",
      tags: ["network", "failure", "partitioning"],
      objectives: [
        "Explain why a network is an unreliable substrate",
        "Distinguish a node failure from a network partition",
        "Reason about the partial-failure problem",
      ],
      steps: [
        {
          title: "One machine is a lie we tell ourselves",
          body:
            "On a single machine, a function call either returns or throws. Across a network, a request can time out <i>after</i> the remote side committed. You cannot tell “slow” from “lost” from “crashed”. This is the <span class=\"term\">partial failure</span> problem.",
          diagram: { kind: "request", active: ["client", "lb"], caption: "The client cannot see what happened behind the LB." },
          changes: ["local call: 2 outcomes", "remote call: 3+ outcomes"],
          callout: {
            kind: "warn",
            text: "Retries are not free: without idempotency, a timeout can double-charge a customer.",
          },
        },
        {
          title: "Partitioning is how we scale",
          body:
            "Split the keyspace by <code>hash(key) mod N</code>, by range, or by explicit shard map. Partitioning buys throughput and loses the ability to do a cheap global operation — every “count all” becomes a scatter-gather.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Each node owns a slice of the keyspace." },
          changes: ["+ write throughput", "− cross-partition joins"],
        },
        {
          title: "Replication is how we survive",
          body:
            "Keep R copies of each partition on independent failure domains. Replication converts “node lost” into “node slow”. It also creates the consistency problem: two copies can diverge during a partition, and you must choose <span class=\"term\">CP or AP</span>.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "A quorum of replicas must agree." },
          changes: ["R = 3", "tolerates 1 failure", "needs quorum"],
          code: {
            lang: "text",
            label: "the two laws you cannot escape",
            source:
              "1. A network can drop, delay, duplicate or reorder any message.\n2. A node can fail at any instant, including after doing the work.\n\nDesign for both, or your system is only correct by accident.",
          },
        },
        {
          title: "The four primitives",
          body:
            "Everything else is built from these: <b>partitioning</b> (who owns what), <b>replication</b> (how many copies), <b>consensus</b> (who decides), and <b>ordering</b> (what happened first). Spark, Kafka, HBase and Flink are four different answers to the same four questions.",
          diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "Nodes, edges and a coordinator." },
          changes: ["partition", "replicate", "agree", "order"],
          callout: {
            kind: "insight",
            text: "When a framework feels magical, find its answer to these four questions — the magic disappears.",
          },
        },
      ],
      takeaway:
        "Design for partial failure. Partition to scale, replicate to survive, and make every retry idempotent.",
    },
    {
      slug: "storage-compute",
      title: "Storage is not compute",
      summary:
        "The single most important architectural split in big data: keep bytes on cheap disks, move code to the bytes, and never move bytes to the code.",
      minutes: 6,
      accent: "violet",
      tags: ["architecture", "data locality", "lakehouse"],
      objectives: [
        "Explain data locality and why it matters",
        "Separate the storage layer from the query layer",
        "Recognise when a lakehouse replaces a warehouse",
      ],
      steps: [
        {
          title: "The old way: move data to compute",
          body:
            "An RDBMS ships rows over the network to the application server that needs them. At 10 GB this is fine. At 1 PB the network is the bottleneck and the database is a very expensive way to move bytes.",
          diagram: { kind: "request", active: ["client", "db"], caption: "Rows cross the network for every query." },
          changes: ["network-bound", "DB is the bottleneck"],
        },
        {
          title: "The Hadoop way: move compute to data",
          body:
            "HDFS stores 128 MB blocks with replication; the scheduler launches a mapper <i>on the node that already has the block</i>. Most reads are local, so the network carries only results. This is <span class=\"term\">data locality</span>.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Tasks run next to their blocks." },
          changes: ["local reads", "network carries results"],
          code: {
            lang: "java",
            label: "MapReduce skeleton",
            source:
              "public static class TokenizerMapper\n    extends Mapper<Object, Text, Text, IntWritable> {\n  private final static IntWritable one = new IntWritable(1);\n  private Text word = new Text();\n\n  public void map(Object key, Text value, Context ctx) throws IOException {\n    for (String t : value.toString().split(\"\\\\s+\")) {\n      word.set(t);\n      ctx.write(word, one);   // key → value\n    }\n  }\n}",
          },
        },
        {
          title: "The cloud way: decouple entirely",
          body:
            "Object storage (S3) is effectively infinite and cheap; compute is rented per second. The <span class=\"term\">lakehouse</span> keeps open table formats (Iceberg, Delta) on object storage and lets Spark, Trino and Flink all query the same bytes. Locality becomes a caching problem, not an architecture.",
          diagram: { kind: "warehouse", active: ["raw", "bronze", "silver", "gold"], caption: "One copy of the data, many engines." },
          changes: ["S3 = source of truth", "compute is ephemeral"],
          callout: {
            kind: "tip",
            text: "Rule of thumb: if the data is read by more than one engine, store it once in an open format.",
          },
        },
        {
          title: "The decision table",
          body:
            "Small + relational → Postgres. Large + schema-on-read → lakehouse. Large + random reads → HBase/Cassandra. Large + scans → Parquet + Spark/Trino. <b>“Big data” is a workload, not a product category.</b>",
          diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "Choose the engine that matches the access pattern." },
          changes: ["OLTP → OLAP", "scan → columnar", "stream → log"],
        },
      ],
      takeaway:
        "Store once in an open format, then let the cheapest engine that matches the access pattern read it.",
    },
  ],
};