import type { Module } from "../types";

export const spark: Module = {
  slug: "spark",
  number: "03",
  title: "Apache Spark",
  blurb:
    "A DAG engine that keeps intermediate data in memory. RDDs, DataFrames, the Catalyst optimizer and Structured Streaming — plus the tuning knobs that actually matter.",
  accent: "blue",
  lessons: [
    {
      slug: "rdd-dag",
      title: "RDDs, DAGs and lineage",
      summary:
        "Spark is a lazy DAG executor. Transformations build a plan; actions run it. Lineage is the fault-tolerance mechanism — and the source of most “why is my job slow” bugs.",
      minutes: 9,
      accent: "blue",
      tags: ["RDD", "DAG", "lineage"],
      objectives: [
        "Separate transformations from actions",
        "Read a Spark DAG and spot the shuffle boundary",
        "Explain lineage, checkpointing and recomputation",
      ],
      steps: [
        {
          title: "Transformations are lazy",
          body:
            "<code>map</code>, <code>filter</code> and <code>join</code> only build a <span class=\"term\">DAG</span> of narrow and wide dependencies. Nothing runs until an <b>action</b> — <code>count</code>, <code>collect</code>, <code>save</code> — forces evaluation. This is why a notebook cell can look instant and the next one takes ten minutes.",
          diagram: { kind: "pipeline", active: ["source", "stage1"], caption: "Plan first, execute on an action." },
          changes: ["transform = plan", "action = run"],
          code: {
            lang: "python",
            label: "lazy until collect",
            source:
              "lines = spark.read.text('s3://lake/events/')   # no job yet\nwords = lines.flatMap(lambda l: l.split(' '))\npairs = words.map(lambda w: (w, 1))\ncounts = pairs.reduceByKey(lambda a, b: a + b)   # still lazy\n\ncounts.take(10)   # ← this triggers the DAG",
          },
        },
        {
          title: "Narrow vs wide dependencies",
          body:
            "A <b>narrow</b> dependency (map, filter) keeps each output partition on one input partition — pipelined, no network. A <b>wide</b> dependency (groupBy, join, repartition) requires a <span class=\"term\">shuffle</span>: all partitions must be rewritten across the network. The DAG is split into stages at every wide dependency.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Stage boundary = shuffle." },
          changes: ["narrow → no shuffle", "wide → shuffle"],
          callout: {
            kind: "insight",
            text: "Count the shuffles in the UI. Each one is a full disk + network exchange.",
          },
        },
        {
          title: "Lineage is the backup plan",
          body:
            "Spark does not replicate intermediate RDDs. If a partition is lost, it <b>recomputes</b> it from the lineage. A long chain of transformations therefore means a long recomputation after a failure. <code>cache()</code> and <code>checkpoint()</code> cut the lineage — at the cost of memory or disk.",
          diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Recompute follows the arrows backwards." },
          changes: ["lineage = recipe", "cache → truncate", "checkpoint → HDFS"],
          code: {
            lang: "python",
            label: "truncate lineage",
            source:
              "sc.setCheckpointDir('s3://lake/checkpoints')\n\ndf = spark.read.parquet('s3://lake/raw/').repartition(200)\ndf = df.filter('country = \\'IN\\'').select('user_id', 'ts')\ndf.checkpoint()          # materialise + cut lineage\ndf.cache()               # reuse across actions",
          },
        },
        {
          title: "Partitions are the unit of parallelism",
          body:
            "A task runs per partition. Too few partitions → idle cores. Too many → scheduler overhead and tiny files. The rule of thumb is <b>2–3× the number of cores</b>, and the shuffle output should be sized so each partition is 100–200 MB.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Tasks = partitions; slots = cores." },
          changes: ["cores × 2–3", "target 128–200 MB/partition"],
          code: {
            lang: "python",
            label: "right-size partitions",
            source:
              "spark.conf.set('spark.sql.shuffle.partitions', '400')  # 200 cores × 2\n\ndf.repartition(400, 'user_id') \\\n  .write.mode('overwrite').parquet('s3://lake/silver/events')",
          },
        },
      ],
      takeaway:
        "Spark is a lazy DAG with lineage-based recovery. Minimise shuffles, cache what you reuse, and size partitions to your cores.",
    },
    {
      slug: "spark-sql",
      title: "DataFrames and the Catalyst optimizer",
      summary:
        "The DataFrame API is a query plan, not a loop. Catalyst rewrites that plan — projection pushdown, predicate pushdown, join reordering — before any code runs.",
      minutes: 8,
      accent: "green",
      tags: ["DataFrame", "Catalyst", "Parquet"],
      objectives: [
        "Explain why DataFrames beat RDDs for structured data",
        "Read a physical plan",
        "Use columnar formats and pushdown effectively",
      ],
      steps: [
        {
          title: "Logical plan → optimized plan → physical plan",
          body:
            "The <span class=\"term\">Catalyst</span> optimizer applies rules to the logical plan: push filters below joins, prune unused columns, fold constants. It then chooses a physical operator (broadcast hash join vs sort-merge join) from statistics. The RDD API skips all of this — you are the optimizer.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Plan rewriting before execution." },
          changes: ["logical → optimized → physical"],
          code: {
            lang: "python",
            label: "inspect the plan",
            source:
              "df = spark.read.parquet('s3://lake/events/') \\\n       .filter('dt = \\'2024-05-01\\'') \\\n       .select('user_id', 'country')\n\ndf.explain(True)   # parsed → analyzed → optimized → physical",
          },
        },
        {
          title: "Predicate and projection pushdown",
          body:
            "With Parquet/ORC, <code>SELECT country FROM events WHERE dt='…'</code> reads one column of one directory. The engine skips row groups using min/max statistics. This is why <b>partitioning + columnar + predicates</b> is the single biggest performance lever in a lakehouse.",
          diagram: { kind: "warehouse", active: ["bronze", "silver"], caption: "Read only the columns and row groups you need." },
          changes: ["column pruning", "row-group skipping"],
          callout: {
            kind: "tip",
            text: "Partition on the column you always filter by (usually date), and sort within the file by the column you range-filter on.",
          },
        },
        {
          title: "Join strategy is chosen for you",
          body:
            "A small table is <b>broadcast</b> to every executor; a large/large join becomes <b>sort-merge</b> with a shuffle. If the broadcast is chosen wrongly, the driver OOMs. If sort-merge is chosen for a tiny table, you pay a needless shuffle.",
          diagram: { kind: "graph", active: ["a", "b", "d", "f"], caption: "Join graph across partitions." },
          changes: ["broadcast → small", "sort-merge → large"],
          code: {
            lang: "python",
            label: "force a strategy",
            source:
              "from pyspark.sql.functions import broadcast\n\nbig.join(broadcast(dim_country), 'country_id') \\\n    .groupBy('dim_country.region') \\\n    .count().show()",
          },
        },
        {
          title: "Skew is the silent killer",
          body:
            "One null or default value can produce a 50 GB partition while the rest are 50 MB. <b>Salting</b>, <code>skew join</code> hints, or AQE's automatic skew handling split the hot partition. Enable <code>spark.sql.adaptive.enabled=true</code> first — it fixes most skew and partition-size problems automatically.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "One hot key, one hot task." },
          changes: ["AQE on", "skew join", "salting"],
          code: {
            lang: "python",
            label: "adaptive execution",
            source:
              "spark.conf.set('spark.sql.adaptive.enabled', 'true')\nspark.conf.set('spark.sql.adaptive.skewJoin.enabled', 'true')\nspark.conf.set('spark.sql.adaptive.coalescePartitions.enabled', 'true')",
          },
        },
      ],
      takeaway:
        "Write declarative DataFrames, read the physical plan, and let Catalyst do the rewriting. Partition + columnar + AQE handles most performance work.",
    },
    {
      slug: "structured-streaming",
      title: "Structured Streaming: micro-batch and continuous",
      summary:
        "The same DataFrame API, but the plan runs forever over an append-only input. Micro-batch gives exactly-once with a checkpoint; continuous gives low latency with at-least-once.",
      minutes: 8,
      accent: "orange",
      tags: ["streaming", "watermarks", "checkpoint"],
      objectives: [
        "Explain the micro-batch execution model",
        "Use watermarks and windowed aggregation",
        "Reason about output modes and checkpoints",
      ],
      steps: [
        {
          title: "An infinite table",
          body:
            "A streaming DataFrame is a table that keeps growing. Each <span class=\"term\">micro-batch</span> is a small, bounded query over the new rows. Because the batch is deterministic and the offset is recorded in a <b>checkpoint</b>, a restart resumes exactly where it failed.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Offsets are committed per micro-batch." },
          changes: ["unbounded table", "micro-batch = small batch"],
          code: {
            lang: "python",
            label: "read from Kafka",
            source:
              "raw = (spark.readStream\n       .format('kafka')\n       .option('kafka.bootstrap.servers', 'kafka:9092')\n       .option('subscribe', 'events')\n       .option('startingOffsets', 'latest')\n       .load())\n\nevents = raw.selectExpr('CAST(key AS STRING)', 'CAST(value AS STRING)')",
          },
        },
        {
          title: "Event time and watermarks",
          body:
            "Events arrive late and out of order. The <span class=\"term\">watermark</span> is a moving bound on lateness: once the watermark passes a window, that window is closed and late rows are dropped (or sent to a side output). Without a watermark, windows never close and state grows forever.",
          diagram: { kind: "stream", active: ["topic", "c2"], caption: "Watermark = how late is too late." },
          changes: ["event time ≠ arrival", "watermark bounds state"],
          callout: {
            kind: "warn",
            text: "A watermark of 10 minutes means up to 10 minutes of state per window. Size memory accordingly.",
          },
        },
        {
          title: "Windowed aggregation",
          body:
            "Group by a time window and aggregate. The engine keeps per-key state between micro-batches, then emits deltas. <b>Append</b> mode only emits final rows; <b>update</b> mode emits changes; <b>complete</b> mode rewrites the whole table (usually a bad idea).",
          diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "State + window + watermark." },
          changes: ["append / update / complete"],
          code: {
            lang: "python",
            label: "5-minute tumbling window",
            source:
              "from pyspark.sql.functions import window, count\n\ncounts = (events\n  .withWatermark('event_time', '10 minutes')\n  .groupBy(window('event_time', '5 minutes'))\n  .agg(count('*').alias('n')))\n\nquery = (counts.writeStream\n  .format('iceberg')\n  .outputMode('append')\n  .option('checkpointLocation', 's3://lake/cp/ev')\n  .option('path', 's3://lake/gold/event_counts')\n  .trigger(processingTime='30 seconds')\n  .start())",
          },
        },
        {
          title: "Exactly-once is a system property",
          body:
            "Kafka's idempotent producer + transactional sink + checkpointed offsets give exactly-once <i>within</i> the stream. A non-transactional external API cannot be made exactly-once by Spark alone — you need idempotency keys or a transactional outbox.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Commit offsets and sink together." },
          changes: ["source + sink + cp", "or idempotent writes"],
          code: {
            lang: "text",
            label: "checkpoint contract",
            source:
              "checkpointLocation must be:\n  • unique per query\n  • on durable storage (S3/HDFS)\n  • never reused for a different query\n\nChanging the query logic invalidates the checkpoint —\ndelete it and restart from the source.",
          },
        },
      ],
      takeaway:
        "Structured Streaming is a forever-running batch query. Watermarks bound state, checkpoints give recovery, and exactly-once needs a transactional sink.",
    },
    {
      slug: "spark-tuning",
      title: "Spark tuning that actually matters",
      summary:
        "Most Spark performance problems are data layout, skew and shuffle volume — not JVM flags. Fix those first, then tune memory.",
      minutes: 7,
      accent: "violet",
      tags: ["performance", "memory", "shuffle"],
      objectives: [
        "Diagnose a slow stage from the UI",
        "Choose executor memory and parallelism",
        "Reduce shuffle and spill",
      ],
      steps: [
        {
          title: "Read the stage, not the code",
          body:
            "The Spark UI shows per-stage <b>shuffle read/write</b>, <b>spill</b> and <b>task time</b>. A stage with 200 MB shuffle read and 1 s tasks is healthy. A stage with 80 GB shuffle read and 10 min tasks is a skew or partitioning problem.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Shuffle metrics tell the story." },
          changes: ["shuffle read/write", "spill (disk)", "task duration"],
        },
        {
          title: "Memory: execution vs storage",
          body:
            "Executors split memory into a <b>storage</b> region (cache) and an <b>execution</b> region (shuffle, sort, joins). They borrow from each other. Over-caching evicts execution memory and causes spill; under-caching recomputes. Start with 60% execution and cache only what is reused.",
          diagram: { kind: "cluster", active: ["dn1", "dn2"], caption: "Unified memory manager." },
          changes: ["spark.memory.fraction 0.6", "storageFraction 0.5"],
          code: {
            lang: "bash",
            label: "submit flags",
            source:
              "spark-submit \\\n  --master yarn --deploy-mode cluster \\\n  --executor-memory 12g --executor-cores 5 \\\n  --num-executors 20 \\\n  --conf spark.executor.memoryOverhead=2g \\\n  --conf spark.sql.shuffle.partitions=400 \\\n  --conf spark.sql.adaptive.enabled=true \\\n  job.py",
          },
        },
        {
          title: "Cut the shuffle",
          body:
            "Use <code>reduceByKey</code> instead of <code>groupByKey</code>, <code>map-side combine</code>, broadcast joins, and pre-aggregated inputs. Every shuffle writes to local disk, serialises, crosses the network and merges. Removing one can halve the runtime.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Fewer stage boundaries = less data movement." },
          changes: ["reduceByKey > groupByKey", "broadcast small dims"],
          callout: {
            kind: "insight",
            text: "The fastest shuffle is the one you did not do.",
          },
        },
        {
          title: "Skew and small files",
          body:
            "Handle skew with AQE, salting or a two-stage aggregation. Avoid 100,000 tiny output files by coalescing or repartitioning before write; use <code>DISCARD</code>/overwrite partitions instead of rewriting the table.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Balanced partitions, right-sized files." },
          changes: ["AQE skew", "coalesce(50)", "partition overwrite"],
        },
      ],
      takeaway:
        "Measure shuffle and spill first. Fix layout and skew, then set memory. JVM flags are the last 10%.",
    },
  ],
};