import type { Module } from "../types";

export const streaming: Module = {
  slug: "streaming",
  number: "04",
  title: "Streaming & Messaging",
  blurb:
    "Kafka's log, Flink's event-time engine, and the difference between at-least-once, at-most-once and exactly-once. The backbone of every real-time data platform.",
  accent: "rose",
  lessons: [
    {
      slug: "kafka",
      title: "Kafka: a distributed commit log",
      summary:
        "Topics, partitions, offsets and consumer groups. Kafka is not a queue — it is a replayable log, and that distinction changes how you design everything.",
      minutes: 9,
      accent: "orange",
      tags: ["Kafka", "partitions", "offsets"],
      objectives: [
        "Model producers, topics, partitions and consumers",
        "Explain consumer groups and rebalancing",
        "Choose a partition key deliberately",
      ],
      steps: [
        {
          title: "Producers append to partitions",
          body:
            "A topic is a named log split into <span class=\"term\">partitions</span>; each partition is an ordered, append-only sequence of records. The producer picks a partition by key hash (or round-robin), which is why <b>the key determines ordering</b>: all records with the same key land in one partition, in order.",
          diagram: { kind: "stream", active: ["producer", "topic"], caption: "Append-only, ordered per partition." },
          changes: ["topic → partitions", "key → partition"],
          code: {
            lang: "java",
            label: "producer",
            source:
              "Properties p = new Properties();\np.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, \"kafka:9092\");\np.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);\np.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class);\n\ntry (var producer = new KafkaProducer<String, String>(p)) {\n  producer.send(new ProducerRecord<>(\"events\", userId, json),\n    (m, e) -> { if (e != null) e.printStackTrace(); });\n}",
          },
        },
        {
          title: "Consumers read by offset",
          body:
            "A consumer stores its position as an <span class=\"term\">offset</span> per partition. It is not a queue: the message is not deleted when read. Rewind the offset and the consumer re-reads. This is what makes Kafka a <b>replayable source of truth</b> for reprocessing.",
          diagram: { kind: "stream", active: ["topic", "c1", "c2"], caption: "Each group keeps its own offsets." },
          changes: ["offset = position", "no delete on read"],
          callout: {
            kind: "insight",
            text: "“Kafka is a queue” is the single most expensive misconception in data engineering.",
          },
        },
        {
          title: "Consumer groups scale partitions",
          body:
            "Consumers in the same group split partitions; each partition is consumed by exactly one consumer in the group. A new group gets the full stream independently. Adding consumers beyond the partition count does nothing — <b>partitions are the parallelism unit</b>.",
          diagram: { kind: "stream", active: ["topic", "c1", "c2", "c3"], caption: "Group A: 3 consumers, 3 partitions." },
          changes: ["1 partition → 1 consumer", "new group = new reader"],
          code: {
            lang: "java",
            label: "consumer",
            source:
              "props.put(ConsumerConfig.GROUP_ID_CONFIG, \"billing-v1\");\nprops.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, \"earliest\");\n\ntry (var c = new KafkaConsumer<String, String>(props)) {\n  c.subscribe(List.of(\"events\"));\n  while (true) {\n    var records = c.poll(Duration.ofMillis(500));\n    for (var r : records) process(r);   // idempotent!\n    c.commitSync();                     // at-least-once\n  }\n}",
          },
        },
        {
          title: "Replication, ISR and acks",
          body:
            "Each partition has a leader and <i>f</i> followers. The <span class=\"term\">ISR</span> is the set of replicas caught up with the leader. <code>acks=all</code> + <code>min.insync.replicas=2</code> means a write is only committed when two replicas have it — the usual durability/throughput trade-off.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Leader + ISR replicas." },
          changes: ["acks=all", "min.insync=2", "RF=3"],
          code: {
            lang: "properties",
            label: "broker + topic config",
            source:
              "offsets.topic.replication.factor=3\ndefault.replication.factor=3\nmin.insync.replicas=2\n\n# producer\nacks=all\nenable.idempotence=true\nmax.in.flight.requests.per.connection=5",
          },
        },
        {
          title: "Delivery semantics are your choice",
          body:
            "<b>At-most-once</b>: commit before processing (loss on crash). <b>At-least-once</b>: process then commit (duplicates on crash) — the default and usually correct with idempotent writes. <b>Exactly-once</b>: idempotent producer + transactional read-process-write. Choose based on whether duplicates are harmful.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Commit position is the semantics." },
          changes: ["≤ once", "≥ once", "= once (transactions)"],
        },
      ],
      takeaway:
        "Kafka is a partitioned, replayable log. Keys give ordering, groups give scale, and offsets give you the delivery semantics you choose.",
    },
    {
      slug: "kafka-internals",
      title: "Inside Kafka: segments, ISR and rebalance",
      summary:
        "What happens on disk, how a leader is elected, and why a consumer group rebalance can stall your pipeline for seconds.",
      minutes: 7,
      accent: "violet",
      tags: ["Kafka internals", "ISR", "rebalance"],
      objectives: [
        "Describe log segments and index files",
        "Explain leader election and unclean leader election",
        "Reduce rebalance pain with static membership",
      ],
      steps: [
        {
          title: "A partition is a directory of segments",
          body:
            "Each partition is a set of <span class=\"term\">log segments</span> (default 1 GB) plus a sparse index mapping offsets to file positions. Reads are sequential; the page cache does most of the work. Retention deletes whole segments, never individual records.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Segments on disk, index in memory." },
          changes: ["segment = 1 GB", "retention = delete segment"],
          code: {
            lang: "bash",
            label: "inspect on disk",
            source:
              "ls -lh /var/lib/kafka/data/events-0/\nkafka-log-dirs.sh --bootstrap-server kafka:9092 --describe\nkafka-dump-log.sh --files /var/lib/kafka/data/events-0/00000000000000000000.log",
          },
        },
        {
          title: "Leader election and ISR shrink",
          body:
            "The controller (one broker, elected via ZooKeeper or KRaft) assigns a leader per partition. If the leader dies, a replica in the <span class=\"term\">ISR</span> becomes leader. If all ISR members are gone, <code>unclean.leader.election</code> decides between availability (data loss) and durability (unavailability).",
          diagram: { kind: "consensus", active: ["leader", "f1"], caption: "Controller moves leadership within the ISR." },
          changes: ["unclean=true → loss", "unclean=false → stall"],
          callout: {
            kind: "warn",
            text: "Never enable unclean leader election for an event-sourced system.",
          },
        },
        {
          title: "Rebalance is a stop-the-world-ish event",
          body:
            "When a consumer joins or leaves, the group reassigns partitions and every consumer stops fetching during the <b>rebalance</b>. With the eager protocol this can take seconds. <b>Static membership</b> (<code>group.instance.id</code>) plus cooperative rebalancing avoids the full stop.",
          diagram: { kind: "stream", active: ["topic", "c1", "c2", "c3"], caption: "Rebalance redistributes partitions." },
          changes: ["eager → stop", "cooperative → incremental"],
          code: {
            lang: "properties",
            label: "consumer settings",
            source:
              "partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor\ngroup.instance.id=billing-01\nsession.timeout.ms=45000\nheartbeat.interval.ms=15000\nmax.poll.interval.ms=300000",
          },
        },
        {
          title: "KRaft removes the ZooKeeper",
          body:
            "Kafka 3.x can run in <span class=\"term\">KRaft</span> mode: metadata is a replicated log managed by the brokers themselves. Fewer moving parts, faster failover, and no separate ensemble to secure and upgrade.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2"], caption: "Metadata quorum inside the cluster." },
          changes: ["− ZooKeeper", "+ KRaft quorum"],
        },
      ],
      takeaway:
        "Kafka durability comes from the ISR, ordering from partitions, and rebalance behaviour from your consumer configuration.",
    },
    {
      slug: "flink",
      title: "Flink: event time, state and watermarks",
      summary:
        "A true streaming engine: continuous processing, event-time windows, large keyed state and exactly-once checkpoints. Built for the cases micro-batch struggles with.",
      minutes: 9,
      accent: "green",
      tags: ["Flink", "state", "watermarks"],
      objectives: [
        "Contrast Flink's continuous model with micro-batch",
        "Explain keyed state, watermarks and checkpoints",
        "Know when to choose Flink over Spark",
      ],
      steps: [
        {
          title: "Continuous, not micro-batch",
          body:
            "Flink processes records one at a time through a long-running operator graph. Latency is per-record (milliseconds), not per-batch (seconds). The trade-off is a more complex state and checkpoint story.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Per-record processing." },
          changes: ["record-at-a-time", "ms latency"],
        },
        {
          title: "Keyed state is the feature",
          body:
            "Flink keeps <span class=\"term\">keyed state</span> (maps, lists, values) per key, backed by RocksDB on local disk and snapshotted to S3. A 10 TB state is normal. This is what enables session windows, deduplication and joins over long periods.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "State partitioned by key." },
          changes: ["RocksDB state", "incremental checkpoints"],
          code: {
            lang: "java",
            label: "keyed process function",
            source:
              "public class Dedup extends KeyedProcessFunction<String, Event, Event> {\n  private ValueState<Boolean> seen;\n\n  public void open(Configuration c) {\n    seen = getRuntimeContext().getState(\n      new ValueStateDescriptor<>(\"seen\", Boolean.class));\n  }\n\n  public void processElement(Event e, Context ctx, Collector<Event> out)\n      throws Exception {\n    if (seen.value() == null) { seen.update(true); out.collect(e); }\n  }\n}",
          },
        },
        {
          title: "Watermarks and allowed lateness",
          body:
            "A watermark says “no more events with timestamp ≤ T”. Windows fire when the watermark passes their end. <b>Allowed lateness</b> keeps state a bit longer and fires late firings; a side output captures rows that are too late. Without watermarks, event-time windows never fire.",
          diagram: { kind: "stream", active: ["topic", "c2"], caption: "Watermark drives window firing." },
          changes: ["watermark = bound", "allowedLateness", "side output"],
          callout: {
            kind: "tip",
            text: "Use event time for analytics, processing time only for operational timeouts.",
          },
        },
        {
          title: "Checkpoint = distributed snapshot",
          body:
            "Flink's <span class=\"term\">Chandy–Lamport</span>-style checkpoint barriers flow through the graph; each operator snapshots its state asynchronously. On failure, state and offsets are restored together, giving exactly-once for stateful sinks. <b>Savepoints</b> are manual, versioned snapshots for upgrades.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Aligned barriers + state snapshot." },
          changes: ["checkpoint = auto", "savepoint = manual"],
          code: {
            lang: "java",
            label: "enable checkpoints",
            source:
              "StreamExecutionEnvironment env = ...;\nenv.enableCheckpointing(30_000, CheckpointingMode.EXACTLY_ONCE);\nenv.getCheckpointConfig().setMinPauseBetweenCheckpoints(10_000);\nenv.getCheckpointConfig().setCheckpointTimeout(600_000);\nenv.setStateBackend(new EmbeddedRocksDBStateBackend(true));",
          },
        },
        {
          title: "Flink vs Spark",
          body:
            "Choose <b>Flink</b> for low-latency, large-state, event-time semantics. Choose <b>Spark</b> for unified batch/stream with a simpler operational story and better batch ecosystem. Many platforms run both: Flink for the live path, Spark for backfills.",
          diagram: { kind: "lambda", active: ["batch", "speed", "serve"], caption: "Both engines, one serving layer." },
          changes: ["Flink → live", "Spark → backfill"],
        },
      ],
      takeaway:
        "Flink is a stateful, event-time stream processor. Watermarks close windows, checkpoints recover state, and RocksDB makes large state practical.",
    },
    {
      slug: "delivery-semantics",
      title: "Exactly-once is a system design",
      summary:
        "No single component gives exactly-once. You get it by combining a replayable source, deterministic processing and an idempotent or transactional sink.",
      minutes: 6,
      accent: "blue",
      tags: ["exactly-once", "idempotency", "transactions"],
      objectives: [
        "State the three semantics precisely",
        "Design an idempotent consumer",
        "Use a transactional outbox when needed",
      ],
      steps: [
        {
          title: "Three semantics, three failure windows",
          body:
            "<b>At-most-once</b> commits before processing: a crash loses the record. <b>At-least-once</b> commits after: a crash replays it. <b>Exactly-once</b> makes the replay invisible. The difference is never the broker — it is <i>when you commit relative to the side effect</i>.",
          diagram: { kind: "stream", active: ["topic", "c1"], caption: "Commit before or after the effect." },
          changes: ["≤1: commit first", "≥1: commit last", "=1: effect is idempotent"],
        },
        {
          title: "Make writes idempotent",
          body:
            "A deterministic key (<code>user_id + event_id</code>) plus an upsert makes a replay harmless. This is the cheapest and most robust exactly-once: the database enforces uniqueness, not the stream.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Unique key = natural dedupe." },
          changes: ["+ event_id", "upsert", "dedupe for free"],
          code: {
            lang: "sql",
            label: "idempotent sink",
            source:
              "MERGE INTO gold.events t\nUSING staging.events s\n  ON t.event_id = s.event_id\nWHEN MATCHED THEN UPDATE SET *\nWHEN NOT MATCHED THEN INSERT *;",
          },
        },
        {
          title: "Transactional outbox",
          body:
            "When a consumer must write to a database <i>and</i> publish to Kafka, a crash between the two creates inconsistency. Write both to one transactional store (the <span class=\"term\">outbox</span>), then relay. The relay is at-least-once; the consumer is idempotent.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "One transaction, then relay." },
          changes: ["DB + outbox in one tx", "relay → Kafka"],
          code: {
            lang: "sql",
            label: "outbox insert",
            source:
              "BEGIN;\n  INSERT INTO orders (id, status) VALUES (42, 'paid');\n  INSERT INTO outbox (id, topic, payload)\n  VALUES (gen_random_uuid(), 'orders', '{\"id\":42}');\nCOMMIT;",
          },
        },
        {
          title: "Test the failure, not the happy path",
          body:
            "Kill the consumer after the DB write but before the offset commit. Replay. Assert the row count and the downstream totals are unchanged. If your test cannot express that, you do not have exactly-once — you have a hope.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Crash between commit and effect." },
          changes: ["kill -9 mid-tx", "replay", "assert unchanged"],
          callout: {
            kind: "insight",
            text: "Exactly-once is an emergent property of the whole pipeline, not a checkbox in a config file.",
          },
        },
      ],
      takeaway:
        "Exactly-once = replayable source + deterministic transform + idempotent or transactional sink. Design the crash window, then test it.",
    },
  ],
};