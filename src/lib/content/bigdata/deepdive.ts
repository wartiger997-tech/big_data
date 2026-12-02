import type { LessonStep } from "../types";

/**
 * Extra steps appended to the base lessons in `index.ts`.
 * Each entry adds depth: failure modes, numbers, internals or an
 * operational detail that the narrative step could not carry.
 */
export const deepdiveSteps: Record<string, LessonStep[]> = {
  "what-is-big-data": [
    {
      title: "The unit economics of scale",
      body:
        "A 2 GB file on one machine costs nothing. The same file at 1,000× is 2 TB: still one machine, but now a 24×7 job. At 1,000,000× it is 2 PB and the question is no longer “which library” but <span class=\"term\">how many failure domains</span>. Cost grows with data, but operational complexity grows with nodes — and nodes are what actually break.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Complexity scales with nodes, not bytes." },
      changes: ["2 GB → 1 node", "2 TB → 1 node, 24×7", "2 PB → N nodes"],
      callout: {
        kind: "insight",
        text: "The first question in a design review should be “how many machines?”, because that is where the failure modes live.",
      },
    },
    {
      title: "Batch, interactive, streaming",
      body:
        "Batch optimises throughput per dollar and tolerates minutes of latency. Interactive optimises p95 under a second and cannot afford a full scan. Streaming optimises freshness and replay. The same bytes can serve all three, but <b>not with one engine</b> — which is why lakehouses pair Spark, Trino and Flink over one table format.",
      diagram: { kind: "lambda", active: ["batch", "speed", "serve", "query"], caption: "One table, three access patterns." },
      changes: ["batch: throughput", "interactive: p95", "stream: freshness"],
    },
  ],
  "distributed-primer": [
    {
      title: "Timeouts are a design decision",
      body:
        "A timeout is a guess about how slow is too slow. Set it from the p99 of the dependency, not a round number. Retries need <span class=\"term\">jitter</span> or they synchronise into a thundering herd; they need a budget or they multiply a partial outage into a full one. Three knobs — timeout, retries, circuit breaker — cover most cascading failures.",
      diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Timeout → retry → breaker." },
      changes: ["timeout = p99", "jitter", "retry budget"],
      code: {
        lang: "python",
        label: "bounded retry",
        source:
          "import random, time\n\ndef call(fn, attempts=3, base=0.2):\n    for i in range(attempts):\n        try:\n            return fn()\n        except TimeoutError:\n            if i == attempts - 1:\n                raise\n            time.sleep(base * 2**i + random.random() * 0.1)",
      },
    },
    {
      title: "Idempotence is the real reliability primitive",
      body:
        "You cannot make a network reliable, but you can make an operation repeatable. A write keyed by <code>(user, event_id)</code> is safe to retry; a counter increment is not. Every retry, every consumer replay and every exactly-once claim reduces to this property. Design the key before you design the retry.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Same key, same effect." },
      changes: ["+ idempotency key", "upsert", "safe replay"],
      callout: {
        kind: "warn",
        text: "At-least-once delivery plus a non-idempotent sink is a duplicate generator with extra steps.",
      },
    },
  ],
  "storage-compute": [
    {
      title: "Locality is a spectrum",
      body:
        "HDFS moves code to the block; the lakehouse moves the query to the object store and caches what is hot. Neither is universally right. The useful question is <span class=\"term\">what fraction of bytes cross the network</span>: 0% is ideal, 100% is a scan of S3 from another region, and the bill reflects it.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Local reads vs remote scans." },
      changes: ["HDFS: local", "S3: remote + cache", "same bytes"],
    },
    {
      title: "The three-layer decision",
      body:
        "Storage format (Parquet/Iceberg), compute engine (Spark/Trino/Flink) and catalog (Hive metastore/REST) are independent choices. Most “lock-in” is a catalog decision, not a file-format one. Keep the table open and the engine swappable; that is the entire promise of the lakehouse.",
      diagram: { kind: "warehouse", active: ["bronze", "silver", "gold"], caption: "Format, engine, catalog." },
      changes: ["open format", "engine choice", "catalog"],
      code: {
        lang: "text",
        label: "the contract",
        source:
          "files:      Parquet (columnar, splittable)\ntable:      Iceberg / Delta / Hudi\ncatalog:    REST / Hive / Glue\nengines:    Spark · Trino · Flink · DuckDB\n\nIf the table is open, engines are replaceable.",
      },
    },
  ],
  hdfs: [
    {
      title: "Small files are a metadata attack",
      body:
        "Each block costs ~150 bytes of NameNode heap, and each file costs at least one block. A million 1 KB objects is 150 MB of metadata for 1 GB of data — and a NameNode that cannot breathe. The fix is <span class=\"term\">HAR files</span>, <code>CombineFileInputFormat</code>, or compaction into 128 MB+ Parquet.",
      diagram: { kind: "cluster", active: ["nn"], caption: "The NameNode pays per block." },
      changes: ["1 KB file → 1 block", "150 B heap", "compact"],
      callout: {
        kind: "warn",
        text: "If the NameNode heap is full, HDFS does not slow down — it stops accepting writes.",
      },
    },
    {
      title: "HA is a quorum, not a copy",
      body:
        "NameNode HA runs an active and a standby sharing an edit log on a <span class=\"term\">quorum journal</span> (ZooKeeper or QJM). The standby replays edits continuously; failover promotes it and fences the old active. Without fencing, two NameNodes can diverge — the classic split-brain. Test failover, do not assume it.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Quorum + fencing." },
      changes: ["active / standby", "journal quorum", "fencing"],
      code: {
        lang: "bash",
        label: "check HA",
        source:
          "hdfs haadmin -getServiceState nn1\n hdfs haadmin -getServiceState nn2\nhdfs haadmin -failover --forcefence nn1 nn2",
      },
    },
  ],
  mapreduce: [
    {
      title: "Why the sort is unavoidable",
      body:
        "MapReduce's contract is “all values for a key arrive together, in order”. That requires a total ordering by key, which requires a sort. The framework sorts <i>within</i> each partition and merges across partitions; the reducer sees a stream, not a list. Any “optimisation” that buffers a hot key breaks the memory model.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Sort is the contract." },
      changes: ["total order", "stream reducer", "no buffering"],
      code: {
        lang: "java",
        label: "streaming reducer",
        source:
          "public void reduce(Text key, Iterable<IntWritable> values, Context ctx) {\n  int sum = 0;\n  for (IntWritable v : values) {   // O(1) memory\n    sum += v.get();\n  }\n  ctx.write(key, new IntWritable(sum));\n}",
      },
    },
    {
      title: "Skew is a MapReduce problem too",
      body:
        "One key with 90% of the data sends 90% of the shuffle to one reducer. The framework cannot fix it; you can. Options: <span class=\"term\">salting</span> the key and aggregating twice, a custom partitioner, or a combiner that shrinks the hot key before the network. The symptom is a long tail in the reduce phase.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "One reducer, one hot key." },
      changes: ["salt + two passes", "custom partitioner", "combiner"],
      callout: {
        kind: "tip",
        text: "Look at the reduce task duration distribution. A single 10× outlier is skew, not capacity.",
      },
    },
  ],
  yarn: [
    {
      title: "Memory is the scarce resource",
      body:
        "YARN schedules <b>containers</b> with a memory request and a CPU share. The NodeManager subtracts its own footprint and rounds to the allocation unit. Over-requesting wastes slots; under-requesting triggers the kernel OOM killer and the container is lost mid-task. Set the request from the p95 of real usage.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Requests → scheduling." },
      changes: ["memory request", "CPU share", "OOM risk"],
      code: {
        lang: "xml",
        label: "node capacity",
        source:
          "<property>\n  <name>yarn.nodemanager.resource.memory-mb</name>\n  <value>65536</value>\n</property>\n<property>\n  <name>yarn.scheduler.minimum-allocation-mb</name>\n  <value>1024</value>\n</property>",
      },
    },
    {
      title: "The ApplicationMaster is a SPOF per job",
      body:
        "If the AM container dies, the job fails — YARN does not automatically restart arbitrary AMs unless the application supports it. Long-running services use <span class=\"term\">YARN service</span> or, more commonly today, Kubernetes. For batch, keep AMs small and idempotent; for streaming, run the job outside YARN.",
      diagram: { kind: "request", active: ["client", "lb"], caption: "AM lifecycle = job lifecycle." },
      changes: ["AM restart policy", "service framework", "k8s instead"],
      callout: {
        kind: "insight",
        text: "YARN is a batch-era scheduler. Kubernetes won because it schedules long-running services as naturally as jobs.",
      },
    },
  ],
  hive: [
    {
      title: "The metastore is a database with opinions",
      body:
        "Every query begins with a metastore lookup: table → columns → partitions → storage descriptor. Under concurrent writers this becomes the bottleneck. Use a real RDBMS, cache the metastore client, and avoid <code>MSCK REPAIR</code> on large tables — it is a full directory scan.",
      diagram: { kind: "table", active: ["master", "rs1"], caption: "Metadata lookups precede reads." },
      changes: ["Postgres metastore", "client cache", "avoid MSCK"],
      code: {
        lang: "sql",
        label: "add partitions safely",
        source:
          "ALTER TABLE events ADD IF NOT EXISTS\nPARTITION (dt='2024-05-01')\nLOCATION 's3://lake/events/dt=2024-05-01';",
      },
    },
    {
      title: "ORC/Parquet is a predicate engine",
      body:
        "Column chunks carry min/max and bloom filters; the reader skips row groups that cannot match. That is why <code>WHERE dt='…'</code> is cheap and <code>WHERE lower(url) LIKE '%x%'</code> is not. Put the selective, sargable predicate first and let the format do the pruning.",
      diagram: { kind: "warehouse", active: ["silver"], caption: "Row-group skipping." },
      changes: ["min/max", "bloom filter", "sargable"],
      callout: {
        kind: "warn",
        text: "A function on a column disables ordinary pruning. Use a generated column or an expression index.",
      },
    },
  ],
  hbase: [
    {
      title: "Compaction is the cost of LSM",
      body:
        "Writes are cheap because they are append-only; reads pay by merging the MemStore with HFiles. <span class=\"term\">Major compaction</span> rewrites everything and drops tombstones, but it is I/O heavy and can stall a region. Schedule it off-peak and size the region so compaction stays bounded.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Read amplification vs write speed." },
      changes: ["minor vs major", "off-peak", "region size"],
      code: {
        lang: "bash",
        label: "inspect and compact",
        source:
          "hbase shell\n> status 'detailed'\n> compaction 'events', 'f'\n> major_compact 'events'",
      },
    },
    {
      title: "TTL and versions are correctness",
      body:
        "Every cell has a timestamp and a version count. Without a TTL, deleted cells stay as tombstones until <code>gc_grace_seconds</code> after the last replica could have seen them. Set TTL explicitly, keep versions at 1–3, and never rely on HBase as a queue with second-scale TTLs.",
      diagram: { kind: "table", active: ["rs1"], caption: "Versions + TTL." },
      changes: ["TTL", "VERSIONS 1–3", "gc_grace"],
      callout: {
        kind: "warn",
        text: "Tombstone-heavy scans are the number one cause of “HBase is slow” incidents.",
      },
    },
  ],
  "rdd-dag": [
    {
      title: "Cache is not a checkpoint",
      body:
        "<code>cache()</code> keeps a partition in memory for reuse, but it is lost when the executor dies. <code>checkpoint()</code> writes to durable storage and <i>truncates lineage</i>. If your job is a 40-stage chain, checkpoint before the expensive iterative section — or every failure recomputes the whole chain.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Lineage depth = recompute cost." },
      changes: ["cache: volatile", "checkpoint: durable", "truncate"],
      code: {
        lang: "python",
        label: "checkpoint an iterative job",
        source:
          "sc.setCheckpointDir('s3://lake/cp')\n\nrdd = rdd.cache()\nfor i in range(10):\n    rdd = rdd.map(step)\n    if i % 3 == 0:\n        rdd.checkpoint()\n        rdd.count()   # materialise",
      },
    },
    {
      title: "Partition sizing is a latency knob",
      body:
        "Too few partitions leaves cores idle; too many creates scheduler overhead and tiny shuffle blocks. Target <b>2–3× cores</b> and 100–200 MB per partition. AQE can coalesce at runtime, but it cannot create parallelism that the plan never asked for.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Tasks = partitions." },
      changes: ["2–3× cores", "128–200 MB", "AQE coalesce"],
      callout: {
        kind: "tip",
        text: "If the job is fast with 8 partitions and slow with 800, you have a scheduler problem, not a data problem.",
      },
    },
  ],
  "spark-sql": [
    {
      title: "Broadcast joins have a ceiling",
      body:
        "A broadcast join ships the small side to every executor. That is excellent until the “small” side is 8 GB and the driver OOMs. Set <code>spark.sql.autoBroadcastJoinThreshold</code> deliberately, and use <code>BROADCAST</code> hints only for dimensions you know are tiny.",
      diagram: { kind: "graph", active: ["a", "b", "d", "f"], caption: "Small side → every executor." },
      changes: ["threshold 10 MB default", "driver memory", "hint"],
      code: {
        lang: "python",
        label: "control broadcast",
        source:
          "spark.conf.set('spark.sql.autoBroadcastJoinThreshold', str(64 * 1024 * 1024))\n\nfrom pyspark.sql.functions import broadcast\nbig.join(broadcast(dim), 'id')",
      },
    },
    {
      title: "AQE fixes what it can see",
      body:
        "Adaptive execution uses runtime shuffle statistics to coalesce partitions, convert sort-merge to broadcast and split skewed partitions. It cannot fix a bad file layout or a cross join. Enable it first, then read the final plan — the “final plan” tab shows what actually ran.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Runtime re-planning." },
      changes: ["coalesce", "skew split", "final plan"],
      callout: {
        kind: "insight",
        text: "The optimized plan is a hypothesis; the final plan is the experiment.",
      },
    },
  ],
  "structured-streaming": [
    {
      title: "State is the hidden cost",
      body:
        "Every window and every aggregation keeps per-key state between micro-batches. A 10-minute watermark over 100M keys is a large RocksDB. State grows with <b>key cardinality × window duration</b>, not with throughput. Bound it with watermarks, TTLs and short windows.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Cardinality × duration." },
      changes: ["state = keys × time", "TTL", "watermark"],
      code: {
        lang: "python",
        label: "bound the state",
        source:
          "counts = (events\n  .withWatermark('event_time', '5 minutes')\n  .groupBy(window('event_time', '1 minute'))\n  .agg(count('*')))",
      },
    },
    {
      title: "Checkpoint layout is a contract",
      body:
        "The checkpoint directory holds offsets, state and the query plan. Reusing it for a different query silently restores the wrong offsets. Deleting it forces a full replay. Treat it like a database volume: unique per query, durable, backed up, never edited by hand.",
      diagram: { kind: "consensus", active: ["leader", "f1"], caption: "Offsets + state + plan." },
      changes: ["unique dir", "durable", "versioned"],
      callout: {
        kind: "warn",
        text: "Changing the query logic while keeping the checkpoint is the most common streaming outage.",
      },
    },
  ],
  "spark-tuning": [
    {
      title: "Spill is a symptom, not a setting",
      body:
        "Spill means an operator needed more memory than the execution pool had. Raising <code>spark.memory.fraction</code> helps only if the data fits; otherwise you are trading memory for disk I/O. Fix the layout first: fewer columns, sorted inputs, smaller partitions, less skew.",
      diagram: { kind: "cluster", active: ["dn1", "dn2"], caption: "Execution vs storage." },
      changes: ["spill → disk", "layout first", "memory second"],
      code: {
        lang: "python",
        label: "reduce spill",
        source:
          "df = df.select('id', 'ts', 'country')          # prune columns\n df = df.repartition(400, 'id')                  # right-size\n df = df.sortWithinPartitions('id')               # help joins",
      },
    },
    {
      title: "The three numbers to watch",
      body:
        "Shuffle read bytes, spill bytes and task duration p95. If shuffle is high, cut a stage. If spill is high, fix memory or skew. If p95 is high but the max is normal, you have a capacity problem; if the max is 10× the p95, you have skew. Everything else is secondary.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Shuffle · spill · p95." },
      changes: ["shuffle", "spill", "p95 vs max"],
      callout: {
        kind: "tip",
        text: "Screenshot the stage UI before and after a change. Anecdotes do not survive a design review.",
      },
    },
  ],
  kafka: [
    {
      title: "Partition count is forever",
      body:
        "You can add partitions but never remove them, and adding them rehashes keys — so the same key may move to a new partition and lose ordering with its earlier records. Choose the count for peak parallelism plus headroom, and key by the entity whose order matters.",
      diagram: { kind: "stream", active: ["topic", "c1", "c2"], caption: "Partitions are the parallelism unit." },
      changes: ["+ partitions only", "key reshuffle", "order per key"],
      callout: {
        kind: "warn",
        text: "More partitions is not free: each one costs file handles, replication bandwidth and consumer coordination.",
      },
    },
    {
      title: "Retention is a replay policy",
      body:
        "Retention by time or size deletes whole segments. If a consumer is offline longer than the retention, its offsets are invalid and it must reprocess from an earlier position — or skip. Size retention for the longest expected outage plus a backfill window, and monitor consumer lag against it.",
      diagram: { kind: "stream", active: ["topic", "c1"], caption: "Retention vs consumer lag." },
      changes: ["time / size", "lag alert", "replay window"],
      code: {
        lang: "bash",
        label: "check lag",
        source:
          "kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\\n  --describe --group billing\n\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --entity-type topics --entity-name events --describe",
      },
    },
  ],
  "kafka-internals": [
    {
      title: "A segment is immutable",
      body:
        "Active writes go to the last segment; older segments are sealed and indexed. That is why retention is a delete, not a rewrite, and why a corrupted segment can be truncated without touching the rest. <span class=\"term\">Log compaction</span> is the exception: it rewrites keys to keep only the latest value.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Sealed segments + sparse index." },
      changes: ["active segment", "sealed", "compaction"],
      code: {
        lang: "bash",
        label: "inspect",
        source:
          "kafka-dump-log.sh --files /var/lib/kafka/data/events-0/00000000000000000000.log \\\n  | head -20\n\nkafka-configs.sh --bootstrap-server localhost:9092 \\\n  --entity-type topics --entity-name events --alter \\\n  --add-config cleanup.policy=compact",
      },
    },
    {
      title: "The controller is a metadata service",
      body:
        "In KRaft, a quorum of brokers stores the metadata log and elects a controller. It assigns leaders, watches ISR changes and fences the old leader. Controller failover is fast because state is a replicated log — but it is still a failover, so clients must retry.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Metadata quorum." },
      changes: ["KRaft", "controller election", "client retry"],
      callout: {
        kind: "insight",
        text: "Kafka's metadata plane is itself a small consensus system. That is the pattern, not an implementation detail.",
      },
    },
  ],
  flink: [
    {
      title: "State backends trade latency for size",
      body:
        "The hash map backend keeps state in the JVM heap: fastest, limited by memory. RocksDB keeps it on local disk with an in-memory block cache: larger, slightly slower, and the only realistic option for 10 TB state. Checkpoints are incremental, so only changed SSTables are uploaded.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Heap vs RocksDB." },
      changes: ["hash map", "RocksDB", "incremental"],
      code: {
        lang: "java",
        label: "select a backend",
        source:
          "env.setStateBackend(new EmbeddedRocksDBStateBackend(true));\nenv.getCheckpointConfig().setCheckpointStorage(\n  new FileSystemCheckpointStorage(\"s3://lake/flink/cp\"));",
      },
    },
    {
      title: "Backpressure is normal",
      body:
        "A slow sink propagates back through the operator chain; buffers fill and throughput drops. That is the system protecting itself. The fix is not a bigger timeout — it is a faster sink, a wider key space or a different parallelism. Align checkpoints under backpressure with unaligned mode.",
      diagram: { kind: "stream", active: ["topic", "c1", "c2"], caption: "Backpressure propagates upstream." },
      changes: ["buffers", "sink speed", "unaligned"],
      callout: {
        kind: "warn",
        text: "Raising the checkpoint timeout hides backpressure until the state is too large to recover.",
      },
    },
  ],
  "delivery-semantics": [
    {
      title: "The commit position is the semantics",
      body:
        "There are only two choices: commit before the effect (at-most-once) or after (at-least-once). Exactly-once is not a third position — it is a property of the effect. Say the sentence out loud in a design review: “we commit <i>after</i> the write, and the write is keyed.”",
      diagram: { kind: "stream", active: ["topic", "c1"], caption: "Before or after." },
      changes: ["before = loss", "after = duplicate", "keyed = safe"],
    },
    {
      title: "Test the crash window",
      body:
        "A test that only runs the happy path proves nothing about delivery. Kill the process between the database commit and the offset commit, restart, and assert the row count. If the assertion needs a manual cleanup, the pipeline is at-least-once with extra steps.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Crash between effect and commit." },
      changes: ["kill -9", "restart", "assert"],
      code: {
        lang: "bash",
        label: "the only test that matters",
        source:
          "kill -9 $PID          # after DB write, before commit\nstart_consumer\nsleep 5\npsql -c 'SELECT count(*) FROM events'   # must be unchanged",
      },
    },
  ],
  cassandra: [
    {
      title: "Unbounded partitions are a time bomb",
      body:
        "A partition is a list of rows sorted by clustering column. A million rows in one partition is a multi-hundred-MB read that no node can serve in milliseconds. Bound partitions by a bucket (day, 1,000 users) and never use a monotonically increasing clustering key without a bucket.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Bucket the partition." },
      changes: ["+ bucket", "bounded rows", "time bucket"],
      code: {
        lang: "sql",
        label: "bucketed key",
        source:
          "CREATE TABLE events (\n  tenant text, day date, bucket int, ts timestamp,\n  payload text,\n  PRIMARY KEY (tenant, day, bucket, ts)\n);",
      },
    },
    {
      title: "Compaction strategy follows the workload",
      body:
        "<b>SizeTiered</b> is write-heavy and read-light; <b>Leveled</b> is read-heavy and costs more write I/O; <b>TimeWindow</b> suits TTL'd time series. Choosing wrong shows up as read latency or compaction backlog. Match the strategy to the dominant access pattern, not to a blog post.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Write vs read amplification." },
      changes: ["SizeTiered", "Leveled", "TimeWindow"],
      callout: {
        kind: "tip",
        text: "Watch pending compactions. A growing backlog is the earliest sign the strategy is wrong.",
      },
    },
  ],
  mongodb: [
    {
      title: "Unbounded arrays are a document bomb",
      body:
        "An array that grows without limit eventually crosses the 16 MB document limit and every write rewrites the whole document. Store the unbounded part in a separate collection and reference it. The document is the unit of atomicity and the unit of write amplification.",
      diagram: { kind: "table", active: ["rs1"], caption: "16 MB document ceiling." },
      changes: ["bounded arrays", "reference", "one doc = one write"],
      code: {
        lang: "javascript",
        label: "split the unbounded part",
        source:
          "db.orders.updateOne({_id: 42}, {$set: {status: 'paid'}})\ndb.orderEvents.insertMany([\n  {orderId: 42, type: 'paid', ts: new Date()}\n])",
      },
    },
    {
      title: "Shard key is the forever decision",
      body:
        "A hashed shard key spreads writes but scatters range queries; a ranged key keeps locality but hotspots a growing prefix. You cannot change it without a reshard. Choose for the dominant query and accept that secondary indexes are local to each shard.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Chunks follow the key." },
      changes: ["hashed", "ranged", "reshard cost"],
      callout: {
        kind: "warn",
        text: "A monotonically increasing shard key is a hotspot generator. Hash it or compose a prefix.",
      },
    },
  ],
  redis: [
    {
      title: "Big keys block the event loop",
      body:
        "Redis is single-threaded for command execution. A 10 MB hash read or a <code>KEYS *</code> scan stalls every other client. Use <code>SCAN</code>, split big hashes, and keep values small. Latency is a shared resource — one slow command is everyone's problem.",
      diagram: { kind: "cache", active: ["cache"], caption: "One thread, one queue." },
      changes: ["SCAN not KEYS", "small values", "no big keys"],
      code: {
        lang: "bash",
        label: "find the offenders",
        source:
          "redis-cli --bigkeys\nredis-cli --memkeys\nredis-cli SLOWLOG GET 10\nredis-cli CONFIG GET maxmemory-policy",
      },
    },
    {
      title: "Cache invalidation is a product decision",
      body:
        "TTL is the simplest invalidation; explicit deletes are precise but couple the writer to the cache. Write-through keeps the cache coherent at the cost of write latency. Whatever you choose, the database must remain the source of truth — a cold cache is an outage in slow motion.",
      diagram: { kind: "cache", active: ["app", "cache", "db"], caption: "TTL vs explicit delete." },
      changes: ["TTL", "write-through", "DB = truth"],
      callout: {
        kind: "insight",
        text: "If losing the cache loses data, it is not a cache. It is a single point of failure with extra steps.",
      },
    },
  ],
  lakehouse: [
    {
      title: "Metadata is the new data",
      body:
        "An Iceberg table can have 100 TB of Parquet and a 50 MB metadata tree. Every commit rewrites a manifest list; too many small commits make planning slow. Commit in batches, compact manifests, and expire snapshots. The metadata layer needs the same care as the data.",
      diagram: { kind: "warehouse", active: ["bronze", "silver"], caption: "Snapshot → manifest → file." },
      changes: ["batch commits", "rewrite manifests", "expire"],
      code: {
        lang: "sql",
        label: "metadata maintenance",
        source:
          "CALL catalog.system.rewrite_manifests(table => 'lake.events');\nCALL catalog.system.expire_snapshots(\n  table => 'lake.events', older_than => now() - interval '3' day);",
      },
    },
    {
      title: "Z-order and sort order",
      body:
        "Sorting by the filter column makes min/max pruning effective; Z-ordering interleaves several columns so multi-predicate queries can prune too. Neither replaces partitioning — they make the files within a partition skippable. Measure bytes scanned, not runtime, when evaluating a layout.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Sort / Z-order the files." },
      changes: ["sort by filter", "z-order", "bytes scanned"],
      callout: {
        kind: "tip",
        text: "The best optimisation is the row group the reader never opened.",
      },
    },
  ],
  airflow: [
    {
      title: "Idempotence is the scheduler's contract",
      body:
        "Airflow may retry, backfill or rerun a task. If the task appends without a key, every retry duplicates. Write partitions, upserts or a staging table with a deterministic key. The scheduler does not know your data model — it only knows that tasks can fail.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Rerun = overwrite or upsert." },
      changes: ["partition overwrite", "upsert", "no blind append"],
      code: {
        lang: "python",
        label: "idempotent load",
        source:
          "def load(**ctx):\n    ds = ctx['ds']\n    df = extract(ds)\n    df.write.mode('overwrite').option(\n        'partitionOverwriteMode', 'dynamic'\n    ).insertInto('lake.silver.events', overwrite=True)",
      },
    },
    {
      title: "The scheduler is not a queue",
      body:
        "Airflow schedules <i>runs</i>, not records. A high-frequency stream does not belong in a DAG; use a sensor or a streaming job. DAGs are for bounded, retryable work with a clear start and end. If a DAG never ends, it is a service and should be deployed as one.",
      diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Streams are services, not DAGs." },
      changes: ["bounded runs", "sensors", "stream = service"],
      callout: {
        kind: "warn",
        text: "A 5-minute schedule with 20-minute tasks will overlap runs and exhaust workers. Set max_active_runs=1 or fix the duration.",
      },
    },
  ],
  provisioning: [
    {
      title: "Patching and drift",
      body:
        "A hand-built server drifts: a package installed once, a config edited at 2 a.m., a kernel never rebooted. The cure is to rebuild from the script monthly and compare. <span class=\"term\">Unattended upgrades</span> plus a maintenance window beats heroics; a golden image beats both.",
      diagram: { kind: "cluster", active: ["dn1", "dn2"], caption: "Rebuild, do not repair." },
      changes: ["unattended-upgrades", "monthly rebuild", "golden image"],
      code: {
        lang: "bash",
        label: "patch safely",
        source:
          "sudo apt -y install unattended-upgrades\nsudo dpkg-reconfigure -plow unattended-upgrades\nsudo unattended-upgrade --dry-run\n\n# reboot only when needed\n[[ -f /var/run/reboot-required ]] && sudo reboot",
      },
    },
    {
      title: "Secrets do not belong in images",
      body:
        "A Dockerfile <code>ENV PASSWORD=…</code> is a secret in a layer, readable by anyone who can pull the image. Inject secrets at runtime from the orchestrator's secret store, mount them as files, and rotate. The image should be identical in staging and production.",
      diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Config at runtime." },
      changes: ["runtime env", "secret store", "rotate"],
      code: {
        lang: "yaml",
        label: "inject at runtime",
        source:
          "env:\n  - name: DATABASE_URL\n    valueFrom:\n      secretKeyRef:\n        name: app-secrets\n        key: database-url",
      },
    },
  ],
  kubernetes: [
    {
      title: "Requests shape the schedule",
      body:
        "The scheduler filters nodes by requests, then scores by least-allocated. A pod with no requests is scheduled on the smallest node and evicted first under pressure. Set requests from real usage; set limits only where a runaway process would harm neighbours.",
      diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Requests → placement." },
      changes: ["requests", "limits", "QoS class"],
      code: {
        lang: "yaml",
        label: "resources",
        source:
          "resources:\n  requests: { cpu: '500m', memory: '1Gi' }\n  limits:   { memory: '2Gi' }   # no CPU limit",
      },
    },
    {
      title: "Operators encode the runbook",
      body:
        "A StatefulSet gives identity and storage; an operator adds domain knowledge: Kafka's controller quorum, Spark's driver/executor lifecycle, Flink's savepoints. If you find yourself writing a shell script to fix a cluster, that script belongs in an operator or a controller.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Controller loop." },
      changes: ["CRD", "reconcile", "runbook as code"],
      callout: {
        kind: "insight",
        text: "Kubernetes is a platform for building platforms. Operators are how the platform learns your system.",
      },
    },
  ],
  observability: [
    {
      title: "Cardinality is the hidden tax",
      body:
        "A metric label with a user id creates one time series per user. At 10M users that is 10M series and a Prometheus that cannot start. Keep labels bounded (route, status, table), and put unbounded detail in logs or traces.",
      diagram: { kind: "request", active: ["client", "lb"], caption: "Bounded labels only." },
      changes: ["route not user", "status code", "traces for detail"],
      code: {
        lang: "python",
        label: "bounded labels",
        source:
          "REQUESTS = Counter('requests_total', 'requests',\n                    ['route', 'method', 'status'])\n# never: ['user_id']",
      },
    },
    {
      title: "Alert on symptoms, page on impact",
      body:
        "A CPU alert at 80% is a cause; a freshness alert is a symptom users feel. Page on the symptom, dashboard the cause. Every alert needs an owner, a runbook link and a threshold derived from history — otherwise it becomes noise and gets ignored.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Symptom → page; cause → dashboard." },
      changes: ["freshness", "owner", "runbook"],
      callout: {
        kind: "warn",
        text: "An alert nobody acts on is worse than no alert: it trains the team to ignore the channel.",
      },
    },
  ],
  "lambda-kappa": [
    {
      title: "Reprocessing is the real requirement",
      body:
        "Every architecture is judged when the business asks “what did the number look like last March?”. Lambda recomputes from raw; Kappa replays the log. The cost is not storage — it is <span class=\"term\">compute × history × frequency</span>. If you reprocess weekly, Kappa's replay bill will dominate.",
      diagram: { kind: "lambda", active: ["batch", "speed", "serve"], caption: "Recompute vs replay." },
      changes: ["history size", "frequency", "compute"],
      code: {
        lang: "text",
        label: "the back-of-envelope",
        source:
          "reprocess cost ≈ bytes × history × runs_per_year\n\n1 TB/day × 365 × 12 = 4.4 PB scanned/year\n@ $5/TB = $22k/year just for reprocessing",
      },
    },
    {
      title: "Two codebases drift",
      body:
        "Lambda's failure is rarely latency; it is the batch and speed layers disagreeing by 0.5%. Kappa removes the second implementation but moves the complexity into replay and state. Choose the duplication your team can test — both architectures are valid, neither is free.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "One source of truth." },
      changes: ["batch logic", "speed logic", "replay"],
      callout: {
        kind: "insight",
        text: "The best architecture is the one whose failure modes your team has actually seen.",
      },
    },
  ],
  "cost-and-scaling": [
    {
      title: "Egress is the silent line item",
      body:
        "Cross-AZ traffic is charged in both directions; cross-region is worse. A chatty service that calls a database in another zone can double its bill without moving a byte of storage. Co-locate, cache, and batch. Then measure with a cost allocation tag per service.",
      diagram: { kind: "request", active: ["client", "lb", "web1", "db"], caption: "Every hop has a price." },
      changes: ["same AZ", "cache", "tags"],
      code: {
        lang: "bash",
        label: "find the top talkers",
        source:
          "aws ce get-cost-and-usage \\\n  --time-period Start=2024-05-01,End=2024-06-01 \\\n  --granularity MONTHLY \\\n  --metrics UnblendedCost \\\n  --group-by Type=DIMENSION,Key=AZ",
      },
    },
    {
      title: "Unit cost is the only durable metric",
      body:
        "Total bill goes up when the business grows; that is not automatically bad. Cost per TB scanned, per million events and per dashboard query are comparable over time. Put unit cost next to latency in the same review — a 2× faster query at 10× the cost is usually a regression.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "Cost per unit, not total." },
      changes: ["cost / TB", "cost / query", "trend"],
      callout: {
        kind: "tip",
        text: "A dashboard that costs $400/month for 20 users is a product problem. Show the number.",
      },
    },
  ],
  "capstone-log-pipeline": [
    {
      title: "The contract between stages",
      body:
        "Each stage owns one artefact: Kafka owns the raw log, Flink owns the clean Iceberg table, Trino owns query latency, Airflow owns scheduled maintenance. Write the <span class=\"term\">schema and freshness SLO</span> at each boundary. Without it, every team blames the next stage.",
      diagram: { kind: "warehouse", active: ["bronze", "silver", "gold"], caption: "Artefact + SLO per stage." },
      changes: ["schema", "freshness", "owner"],
      code: {
        lang: "yaml",
        label: "stage contract",
        source:
          "stage: silver\nowner: data-platform\nschema: iceberg.lake.events\nfreshness_slo: 2h\nquality_gates:\n  - not_null: event_id\n  - unique: event_id\n  - volume_delta: 0.2",
      },
    },
    {
      title: "Run the failure drill",
      body:
        "Before launch, kill a broker, a TaskManager and the Trino coordinator in staging. Measure detection time, recovery time and data loss. If the runbook is a paragraph in a slide, it is not a runbook. The drill is the only honest test of the architecture.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Detect → recover → verify." },
      changes: ["kill broker", "kill TM", "measure"],
      callout: {
        kind: "insight",
        text: "An architecture is not done when it works. It is done when it fails in a way you have practised.",
      },
    },
  ],
};