import type { Framework } from "./types";
import { frameworkExtras } from "./framework-extras";

export const frameworks: Framework[] = [
  {
    slug: "hadoop",
    name: "Apache Hadoop",
    category: "Batch",
    tagline: "The original distributed batch stack: HDFS + YARN + MapReduce",
    accent: "orange",
    summary:
      "Hadoop made distribution boring. HDFS splits files into replicated blocks, YARN arbitrates cluster resources, and MapReduce runs a shuffle-based job next to the data. It is the ancestor of nearly every system in this course.",
    internals: [
      {
        title: "NameNode",
        body: "Keeps the namespace and block map in RAM (~150 B/block). Two daemons in HA: active and standby, sharing an edit log on a quorum journal.",
      },
      {
        title: "DataNode",
        body: "Stores blocks as local files, sends heartbeats every 3 s and block reports every 6 h. The block scanner verifies checksums in the background.",
      },
      {
        title: "ResourceManager",
        body: "Global scheduler. The ApplicationMaster per job requests containers; NodeManagers launch them as cgroups.",
      },
      {
        title: "Shuffle",
        body: "Map output is partitioned, sorted and spilled; reducers fetch and merge. It is a distributed external sort and usually the bottleneck.",
      },
    ],
    code: {
      lang: "bash",
      label: "start a single-node cluster",
      source:
        "export JAVA_HOME=/usr/lib/jvm/java-17-openjdk\nexport HADOOP_HOME=/opt/hadoop\nexport PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin\n\n# point HDFS at local dirs in etc/hadoop/hdfs-site.xml\nstart-dfs.sh\nstart-yarn.sh\njps   # NameNode, DataNode, SecondaryNameNode, RM, NM",
    },
    diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3"], caption: "HDFS write path" },
    usedBy: ["AWS EMR", "Dataproc", "Cloudera", "Hortonworks"],
    docs: "https://hadoop.apache.org/docs/stable/",
  },
  {
    slug: "spark",
    name: "Apache Spark",
    category: "Batch",
    tagline: "In-memory DAG engine with SQL, streaming and ML",
    accent: "blue",
    summary:
      "Spark replaced disk-based MapReduce with a lazy DAG and memory caching. The same engine runs batch SQL, structured streaming, graph and ML workloads. Catalyst optimizes declarative plans; AQE fixes skew at runtime.",
    internals: [
      {
        title: "Driver",
        body: "Builds the logical plan, hands it to Catalyst, then schedules stages and tasks. The driver is a single point of failure — run it in cluster mode.",
      },
      {
        title: "Executor",
        body: "Long-lived JVM with task slots. Holds cached blocks and shuffle files; memory is split between storage and execution by the unified manager.",
      },
      {
        title: "Shuffle service",
        body: "External process serving shuffle files so executors can die without losing map output. Essential for dynamic allocation.",
      },
      {
        title: "Catalyst + AQE",
        body: "Rule-based logical optimization, cost-based join selection, and runtime coalescing/skew handling from actual shuffle statistics.",
      },
    ],
    code: {
      lang: "python",
      label: "pyspark word count with a real plan",
      source:
        "from pyspark.sql import SparkSession\nfrom pyspark.sql.functions import explode, split, lower\n\nspark = SparkSession.builder.appName('wc').getOrCreate()\n\n(spark.read.text('s3://lake/events/')\n      .select(explode(split(lower('value'), ' ')).alias('w'))\n      .groupBy('w').count()\n      .orderBy('count', ascending=False)\n      .write.mode('overwrite').parquet('s3://lake/gold/words'))",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Spark DAG" },
    usedBy: ["Databricks", "EMR", "Synapse", "Dataproc"],
    docs: "https://spark.apache.org/docs/latest/",
  },
  {
    slug: "kafka",
    name: "Apache Kafka",
    category: "Stream",
    tagline: "A distributed, replayable commit log",
    accent: "orange",
    summary:
      "Kafka stores records in partitioned, ordered, immutable logs. Consumers track offsets instead of deleting messages, which turns the broker into a replayable source of truth for streaming pipelines and event-driven services.",
    internals: [
      {
        title: "Broker",
        body: "Owns partitions, serves produce/fetch, replicates to followers. A controller broker (or KRaft quorum) assigns leaders.",
      },
      {
        title: "Partition log",
        body: "A directory of 1 GB segments plus sparse offset indexes. Reads are sequential and served mostly from the page cache.",
      },
      {
        title: "ISR",
        body: "In-sync replicas. acks=all waits for all ISR members; min.insync.replicas sets durability.",
      },
      {
        title: "Consumer group",
        body: "Partitions are assigned one-to-one to consumers. Offsets are committed per partition; rebalancing redistributes ownership.",
      },
    ],
    code: {
      lang: "bash",
      label: "local Kafka in KRaft mode",
      source:
        "docker run -d --name kafka -p 9092:9092 \\\n  -e KAFKA_NODE_ID=1 \\\n  -e KAFKA_PROCESS_ROLES=broker,controller \\\n  -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \\\n  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \\\n  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \\\n  bitnami/kafka:3.7\n\nkafka-topics.sh --bootstrap-server localhost:9092 --create \\\n  --topic events --partitions 3 --replication-factor 1",
    },
    diagram: { kind: "stream", active: ["producer", "topic", "c1", "c2"], caption: "Kafka log" },
    usedBy: ["LinkedIn", "Uber", "Netflix", "Coinbase"],
    docs: "https://kafka.apache.org/documentation/",
  },
  {
    slug: "flink",
    name: "Apache Flink",
    category: "Stream",
    tagline: "Stateful event-time stream processing",
    accent: "green",
    summary:
      "Flink runs continuous, record-at-a-time operators with large keyed state on RocksDB. Event-time watermarks close windows; distributed checkpoints recover state and offsets together for exactly-once.",
    internals: [
      {
        title: "JobManager",
        body: "Coordinates checkpoints and failover, holds the job graph. HA via ZooKeeper or Kubernetes ConfigMaps.",
      },
      {
        title: "TaskManager",
        body: "Runs operator subtasks in slots; state lives in RocksDB on local NVMe and is snapshotted to S3.",
      },
      {
        title: "Checkpoint barriers",
        body: "Barriers flow with records; aligned snapshots give a consistent cut across all operators. Unaligned checkpoints help backpressure.",
      },
      {
        title: "Watermark generator",
        body: "Tracks event-time progress per source and emits a global minimum. Bounded out-of-orderness is the key parameter.",
      },
    ],
    code: {
      lang: "java",
      label: "event-time window",
      source:
        "env.setStreamTimeCharacteristic(TimeCharacteristic.EventTime);\n\nWatermarkStrategy<Event> wm = WatermarkStrategy\n    .<Event>forBoundedOutOfOrderness(Duration.ofSeconds(10))\n    .withTimestampAssigner((e, ts) -> e.time);\n\nDataStream<Event> events = env.fromSource(kafka, wm, \"kafka\");\n\nevents.keyBy(e -> e.tenant)\n      .window(TumblingEventTimeWindows.of(Time.minutes(5)))\n      .aggregate(new CountAgg())",
    },
    diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Flink job graph" },
    usedBy: ["Alibaba", "ByteDance", "Uber", "Stripe"],
    docs: "https://nightlies.apache.org/flink/flink-docs-stable/",
  },
  {
    slug: "hive",
    name: "Apache Hive",
    category: "Query",
    tagline: "SQL tables over files, with a metastore",
    accent: "mint",
    summary:
      "Hive gave Hadoop a schema. The metastore maps tables to directories and columns to Parquet/ORC fields; HiveServer2 serves JDBC/ODBC. Modern engines (Spark, Trino, Flink) reuse the same metastore.",
    internals: [
      {
        title: "Metastore",
        body: "RDBMS holding table, column, partition and storage-descriptor metadata. Usually MySQL/Postgres with a Derby fallback.",
      },
      {
        title: "HiveServer2",
        body: "Thrift server exposing HiveQL over JDBC/ODBC; runs queries with the configured execution engine.",
      },
      {
        title: "File formats",
        body: "Text (fat), ORC/Parquet (columnar, compressed, predicate pushdown). Vectorized readers process batches of rows.",
      },
      {
        title: "Partitions",
        body: "Directories plus metastore entries; partition pruning avoids reads. Too many partitions overloads the metastore.",
      },
    ],
    code: {
      lang: "sql",
      label: "external ORC table",
      source:
        "CREATE EXTERNAL TABLE pageviews (\n  user_id BIGINT,\n  url STRING,\n  referrer STRING\n)\nPARTITIONED BY (dt STRING)\nSTORED AS ORC\nLOCATION 's3://lake/pageviews/';\n\nMSCK REPAIR TABLE pageviews;   -- discover partitions",
    },
    diagram: { kind: "warehouse", active: ["bronze", "silver"], caption: "Hive over object storage" },
    usedBy: ["AWS Athena (shared metastore)", "EMR", "Databricks (legacy)"],
    docs: "https://hive.apache.org/development/",
  },
  {
    slug: "hbase",
    name: "Apache HBase",
    category: "Storage",
    tagline: "Random reads and writes on HDFS",
    accent: "rose",
    summary:
      "HBase is a sparse, sorted, wide-column store. Row keys index regions; writes hit a WAL and MemStore then flush to HFiles; compaction merges them. Row-level atomicity and TTLs make it a scale-up KV store.",
    internals: [
      {
        title: "HMaster",
        body: "Assigns regions, handles failover and schema changes. Standby masters wait for the active one.",
      },
      {
        title: "RegionServer",
        body: "Serves a set of regions. Each region has a MemStore per column family and immutable HFiles.",
      },
      {
        title: "WAL",
        body: "Write-ahead log for crash recovery; replayed on region open. Can be disabled per table for ephemeral data.",
      },
      {
        title: "Compaction",
        body: "Minor merges a few files; major rewrites all files and drops expired versions/tombstones. Major compaction is I/O heavy.",
      },
    ],
    code: {
      lang: "bash",
      label: "hbase shell",
      source:
        "create 'events', {NAME=>'f', VERSIONS=>3, TTL=>2592000}\nput 'events', 'user:42', 'f:ts', '2024-05-01T10:00:00Z'\nget 'events', 'user:42'\nscan 'events', {LIMIT=>10}\nmajor_compact 'events'",
    },
    diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Regions across RegionServers" },
    usedBy: ["Facebook Messages (historically)", "Adobe", "Sears"],
    docs: "https://hbase.apache.org/book.html",
  },
  {
    slug: "cassandra",
    name: "Apache Cassandra",
    category: "Storage",
    tagline: "Masterless, quorum-replicated wide-column store",
    accent: "green",
    summary:
      "Cassandra hashes partition keys onto a token ring and stores R replicas. Tunable consistency (R + W > N) gives per-query control. LSM writes and tombstones reward careful data modelling.",
    internals: [
      {
        title: "Gossip",
        body: "Nodes exchange state every second to build a failure detector and cluster view without a master.",
      },
      {
        title: "Partitioner",
        body: "Murmur3 hashes the partition key to a token; vnodes assign many tokens per node for even distribution.",
      },
      {
        title: "Commit log + MemTable",
        body: "Durable writes hit the commit log, then the MemTable; flushes produce immutable SSTables.",
      },
      {
        title: "Quorum",
        body: "R + W > N gives overlap. QUORUM/QUORUM with N=3 tolerates one node down without stale reads.",
      },
    ],
    code: {
      lang: "sql",
      label: "cql",
      source:
        "CREATE KEYSPACE app WITH replication =\n  {'class':'NetworkTopologyStrategy','dc1':3};\n\nCREATE TABLE app.events (\n  tenant text, day date, ts timestamp, payload text,\n  PRIMARY KEY (tenant, day, ts)\n) WITH CLUSTERING ORDER BY (ts DESC);\n\nCONSISTENCY QUORUM;\nSELECT * FROM app.events\nWHERE tenant='acme' AND day='2024-05-01' LIMIT 20;",
    },
    diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Token ring" },
    usedBy: ["Apple", "Netflix", "Instagram", "Discord"],
    docs: "https://cassandra.apache.org/doc/latest/",
  },
  {
    slug: "mongodb",
    name: "MongoDB",
    category: "Storage",
    tagline: "Flexible documents with replica sets and sharding",
    accent: "orange",
    summary:
      "MongoDB stores BSON documents, replicates via an oplog, and shards by key range. It suits evolving schemas and app-centric reads; multi-document transactions exist but are not free.",
    internals: [
      {
        title: "WiredTiger",
        body: "LSM-based storage engine with document-level concurrency, compression and checkpoints.",
      },
      {
        title: "Replica set",
        body: "One primary, N secondaries; election via priority and heartbeat. Write concern w:majority for durability.",
      },
      {
        title: "Sharding",
        body: "Config servers hold metadata; mongos routes; chunks migrate between shards based on the shard key.",
      },
      {
        title: "Aggregation pipeline",
        body: "Composed stages executed on the server; $match/$group/$sort can use indexes and spill to disk.",
      },
    ],
    code: {
      lang: "javascript",
      label: "aggregation",
      source:
        "db.orders.aggregate([\n  { $match: { status: 'paid' } },\n  { $group: { _id: '$customer.id', total: { $sum: '$amount' } } },\n  { $sort: { total: -1 } },\n  { $limit: 10 }\n]);",
    },
    diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Replica set" },
    usedBy: ["Coinbase", "Adobe", "eBay", "Forbes"],
    docs: "https://www.mongodb.com/docs/",
  },
  {
    slug: "redis",
    name: "Redis",
    category: "Storage",
    tagline: "In-memory structures, cache and pub/sub",
    accent: "rose",
    summary:
      "Redis is a single-threaded in-memory store with rich data types, TTLs, pub/sub and streams. Persistence is optional; eviction policy and cache patterns are the real design surface.",
    internals: [
      {
        title: "Data structures",
        body: "Strings, hashes, lists, sets, sorted sets, streams, bitmaps and HLLs — all O(1) or O(log n) for the common op.",
      },
      {
        title: "Persistence",
        body: "RDB snapshots (fast, lossy) and AOF (append-only, configurable fsync). Hybrid RDB+AOF is common.",
      },
      {
        title: "Eviction",
        body: "maxmemory + policy: noeviction, allkeys-lru, volatile-lru, allkeys-lfu, volatile-ttl.",
      },
      {
        title: "Replication",
        body: "Async replication to replicas; Sentinel or Cluster for failover/sharding. Cluster uses 16,384 hash slots.",
      },
    ],
    code: {
      lang: "bash",
      label: "redis-cli",
      source:
        "docker run -d --name redis -p 6379:6379 \\\n  redis:7-alpine redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru\n\nredis-cli SET user:42 '{\"name\":\"Ada\"}' EX 300\nredis-cli GET user:42\nredis-cli INFO stats | grep evicted",
    },
    diagram: { kind: "cache", active: ["app", "cache", "db"], caption: "Cache-aside" },
    usedBy: ["Twitter", "GitHub", "Snapchat", "Weibo"],
    docs: "https://redis.io/docs/latest/",
  },
  {
    slug: "iceberg",
    name: "Apache Iceberg",
    category: "Storage",
    tagline: "Open table format with snapshots and hidden partitioning",
    accent: "blue",
    summary:
      "Iceberg adds a metadata layer over object storage: snapshot → manifest list → manifests → data files. It brings ACID commits, time travel, schema evolution and hidden partitioning to S3.",
    internals: [
      {
        title: "Metadata tree",
        body: "metadata.json points at a snapshot; each snapshot has a manifest list; manifests carry per-file column statistics.",
      },
      {
        title: "Hidden partitioning",
        body: "Partition values are derived from source columns by transforms (day(ts), bucket(16, user_id)); queries prune automatically.",
      },
      {
        title: "Optimistic concurrency",
        body: "Writers commit by swapping the metadata pointer; conflicts retry. No locks, safe for multi-engine.",
      },
      {
        title: "Maintenance",
        body: "expire_snapshots, rewrite_data_files (compaction), rewrite_manifests, remove_orphan_files.",
      },
    ],
    code: {
      lang: "sql",
      label: "create + query",
      source:
        "CREATE TABLE lake.events (\n  user_id bigint, ts timestamp, kind string\n) USING iceberg\nPARTITIONED BY (days(ts));\n\nSELECT * FROM lake.events\nWHERE ts BETWEEN '2024-05-01' AND '2024-05-02';\n\nSELECT * FROM lake.events.snapshots;",
    },
    diagram: { kind: "warehouse", active: ["bronze", "silver", "gold"], caption: "Iceberg layers" },
    usedBy: ["Netflix", "Apple", "Airbnb", "Stripe"],
    docs: "https://iceberg.apache.org/docs/latest/",
  },
  {
    slug: "trino",
    name: "Trino (Presto)",
    category: "Query",
    tagline: "Federated SQL over object storage and databases",
    accent: "green",
    summary:
      "Trino is an MPP SQL engine with no storage of its own. A coordinator parses and optimizes; workers pull data from connectors (Iceberg, S3, Postgres, Kafka) and exchange intermediate results in memory.",
    internals: [
      {
        title: "Coordinator",
        body: "Parses SQL, plans stages, assigns tasks to workers, tracks memory and kills over-budget queries.",
      },
      {
        title: "Worker",
        body: "Executes splits (a split ≈ a file range) and exchanges data over HTTP. Memory is the hard limit.",
      },
      {
        title: "Connectors",
        body: "Pluggable metadata + read/write layer per source. Predicate and projection pushdown are connector responsibilities.",
      },
      {
        title: "Fault-tolerant execution",
        body: "Optional task retry with an exchange spool on S3, so a worker loss does not kill the query.",
      },
    ],
    code: {
      lang: "sql",
      label: "federated query",
      source:
        "-- join Iceberg on S3 with Postgres in one query\nSELECT c.country, count(*) AS n\nFROM iceberg.lake.events e\nJOIN postgresql.app.customers c ON c.id = e.user_id\nWHERE e.ts >= current_date - INTERVAL '7' DAY\nGROUP BY 1\nORDER BY n DESC;",
    },
    diagram: { kind: "request", active: ["client", "lb", "web1", "db"], caption: "Coordinator + workers" },
    usedBy: ["Netflix", "LinkedIn", "Airbnb", "Grab"],
    docs: "https://trino.io/docs/current/",
  },
  {
    slug: "airflow",
    name: "Apache Airflow",
    category: "Orchestration",
    tagline: "Python-defined DAGs with pluggable executors",
    accent: "violet",
    summary:
      "Airflow schedules DAGs of tasks, tracks state in a metadata DB, and runs tasks on an executor. It is an orchestrator, not a compute engine: keep tasks idempotent and the boundaries thin.",
    internals: [
      {
        title: "Scheduler",
        body: "Reads the metadata DB, creates task instances for due runs, and queues them. HA with multiple schedulers and row-level locking.",
      },
      {
        title: "Executor",
        body: "Local, Celery or Kubernetes. Decides where a queued task actually runs and reports state back.",
      },
      {
        title: "Metadata DB",
        body: "Postgres/MySQL storing DAGs, runs, task instances, connections and variables. The source of truth for the UI.",
      },
      {
        title: "Workers",
        body: "Stateless processes that pick up tasks. Scale horizontally; the queue is the buffer.",
      },
    ],
    code: {
      lang: "text",
      label: "docker compose",
      source:
        "curl -LfO https://airflow.apache.org/docs/apache-airflow/2.9.2/docker-compose.yaml\nmkdir -p ./dags ./logs ./plugins\necho -e \"AIRFLOW_UID=$(id -u)\" > .env\ndocker compose up airflow-init\ndocker compose up -d",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "DAG runs" },
    usedBy: ["Airbnb (origin)", "Slack", "Robinhood", "Expedia"],
    docs: "https://airflow.apache.org/docs/",
  },
  {
    slug: "docker",
    name: "Docker",
    category: "Orchestration",
    tagline: "Immutable images, reproducible runtime",
    accent: "blue",
    summary:
      "Docker packages an app and its dependencies into layers, then runs it as an isolated process with cgroups and namespaces. The image is the artifact; the container is the running instance.",
    internals: [
      {
        title: "Images",
        body: "Read-only layers referenced by a manifest. COPY/ RUN create layers; cache invalidation follows instruction order.",
      },
      {
        title: "Containers",
        body: "A thin writable layer over the image plus namespaces (pid, net, mnt) and cgroups for CPU/memory.",
      },
      {
        title: "Registry",
        body: "Content-addressed storage for layers and manifests. Pull by digest for reproducibility.",
      },
      {
        title: "Compose",
        body: "A YAML file describing services, networks and volumes; the local equivalent of a K8s manifest.",
      },
    ],
    code: {
      lang: "dockerfile",
      label: "multi-stage build",
      source:
        "FROM maven:3.9-eclipse-temurin-17 AS build\nWORKDIR /src\nCOPY pom.xml ./\nRUN mvn -B dependency:go-offline\nCOPY src ./src\nRUN mvn -B package -DskipTests\n\nFROM eclipse-temurin:17-jre\nWORKDIR /app\nCOPY --from=build /src/target/app.jar app.jar\nUSER 1000:1000\nENTRYPOINT [\"java\",\"-jar\",\"/app/app.jar\"]",
    },
    diagram: { kind: "cluster", active: ["nn", "dn1", "dn2"], caption: "Image → containers" },
    usedBy: ["Everywhere"],
    docs: "https://docs.docker.com/",
  },
  {
    slug: "kubernetes",
    name: "Kubernetes",
    category: "Orchestration",
    tagline: "Declarative scheduling and self-healing",
    accent: "violet",
    summary:
      "Kubernetes reconciles desired state: Deployments for stateless pods, StatefulSets for identity, Jobs for batch. The scheduler places pods by requests; controllers restart, scale and roll out.",
    internals: [
      {
        title: "API server",
        body: "The only component talking to etcd. All controllers and the scheduler watch it. etcd is the source of truth.",
      },
      {
        title: "Scheduler",
        body: "Filters nodes by requests/affinity/taints, then scores. A custom scheduler can be swapped in.",
      },
      {
        title: "Kubelet",
        body: "Per-node agent: pulls images, starts containers, reports status, runs probes.",
      },
      {
        title: "Controllers",
        body: "Reconciliation loops (Deployment, StatefulSet, Job, Operator). Operators encode domain knowledge as CRDs.",
      },
    ],
    code: {
      lang: "bash",
      label: "local kind cluster",
      source:
        "kind create cluster --name bigdata --config - <<'YAML'\nkind: Cluster\napiVersion: kind.x-k8s.io/v1alpha4\nnodes:\n  - role: control-plane\n  - role: worker\n  - role: worker\nYAML\n\nkubectl get nodes\nkubectl run redis --image=redis:7-alpine",
    },
    diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3"], caption: "Control plane + workers" },
    usedBy: ["Spotify", "Uber", "Airbnb", "Shopify"],
    docs: "https://kubernetes.io/docs/home/",
  },
  {
    slug: "prometheus",
    name: "Prometheus + Grafana",
    category: "Orchestration",
    tagline: "Pull-based metrics and dashboards",
    accent: "mint",
    summary:
      "Prometheus scrapes /metrics on a schedule and stores a time series with labels. PromQL queries it; Grafana visualises. Alertmanager routes pages. Low cardinality is the rule.",
    internals: [
      {
        title: "TSDB",
        body: "Local, compressed blocks with a WAL. Retention by size or time; remote_write for long-term storage.",
      },
      {
        title: "Scrape",
        body: "Pull model: every 15 s by default. Service discovery finds targets (K8s, Consul, static).",
      },
      {
        title: "PromQL",
        body: "Vector matching, rate() over counters, histograms via histogram_quantile().",
      },
      {
        title: "Alertmanager",
        body: "Groups, deduplicates, silences and routes alerts to email, Slack or PagerDuty.",
      },
    ],
    code: {
      lang: "yaml",
      label: "scrape config",
      source:
        "global:\n  scrape_interval: 15s\n\nscrape_configs:\n  - job_name: pipeline\n    static_configs:\n      - targets: ['pipeline:9100']\n\nrule_files:\n  - /etc/prometheus/rules.yml",
    },
    diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Metrics flow" },
    usedBy: ["CNCF", "GitLab", "DigitalOcean"],
    docs: "https://prometheus.io/docs/",
  },
  {
    slug: "delta-lake",
    name: "Delta Lake",
    category: "Storage",
    tagline: "ACID transactions and upserts on data lakes",
    accent: "green",
    summary:
      "Delta adds a transaction log (_delta_log) beside Parquet files. Atomic commits, time travel, MERGE and change data feed make it the default lakehouse format on Databricks and a strong Spark-native choice.",
    internals: [
      {
        title: "Transaction log",
        body: "JSON commits plus checkpoint Parquet files. Each commit lists add/remove actions with statistics.",
      },
      {
        title: "MERGE",
        body: "Source-to-target upsert with matched/not-matched clauses; implemented as a join plus delete/insert.",
      },
      {
        title: "OPTIMIZE + ZORDER",
        body: "Compaction into fewer, larger files; Z-ordering co-locates related values to improve pruning.",
      },
      {
        title: "Vacuum",
        body: "Deletes files older than the retention threshold that are no longer referenced by the log.",
      },
    ],
    code: {
      lang: "python",
      label: "delta merge",
      source:
        "from delta.tables import DeltaTable\n\ndt = DeltaTable.forPath(spark, 's3://lake/events')\n\n(dt.alias('t').merge(\n    spark.table('staging.events').alias('s'),\n    't.event_id = s.event_id')\n  .whenMatchedUpdateAll()\n  .whenNotMatchedInsertAll()\n  .execute())",
    },
    diagram: { kind: "warehouse", active: ["bronze", "silver", "gold"], caption: "Delta lakehouse" },
    usedBy: ["Databricks", "Disney", "Apple", "Shell"],
    docs: "https://docs.delta.io/",
  },
  {
    slug: "nifi",
    name: "Apache NiFi",
    category: "Stream",
    tagline: "Visual dataflow with backpressure and provenance",
    accent: "orange",
    summary:
      "NiFi is a drag-and-drop dataflow tool: Processors, FlowFiles, queues with backpressure, and provenance for every byte. It excels at ingestion, routing and edge collection.",
    internals: [
      {
        title: "FlowFile",
        body: "Metadata plus content reference. Content lives in a content repository; metadata in the flowfile repo.",
      },
      {
        title: "Processor",
        body: "A unit of work with relationships (success, failure). Runs on a thread pool with a run schedule.",
      },
      {
        title: "Backpressure",
        body: "Queues pause upstream processors when full, so the flow self-throttles instead of dropping data.",
      },
      {
        title: "Provenance",
        body: "A lineage event per FlowFile mutation; replay from any point in the chain.",
      },
    ],
    code: {
      lang: "text",
      label: "run locally",
      source:
        "docker run -d --name nifi -p 8443:8443 \\\n  -e SINGLE_USER_CREDENTIALS_USERNAME=admin \\\n  -e SINGLE_USER_CREDENTIALS_PASSWORD=supersecret123 \\\n  apache/nifi:1.27.0\n\n# open https://localhost:8443/nifi",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "NiFi flow" },
    usedBy: ["GE", "NASA", "Capital One"],
    docs: "https://nifi.apache.org/docs.html",
  },
  {
    slug: "superset",
    name: "Apache Superset",
    category: "Query",
    tagline: "BI dashboards over any SQL engine",
    accent: "rose",
    summary:
      "Superset is a thin BI layer: it stores dashboards and queries, then delegates execution to Trino, Spark, Postgres or Druid. No data copy, so the warehouse remains the source of truth.",
    internals: [
      {
        title: "Metadata DB",
        body: "Holds dashboards, charts, datasets and users. Runs on Postgres/MySQL in production.",
      },
      {
        title: "Query layer",
        body: "SQLAlchemy-based connectors translate Superset datasets into engine SQL; results are cached by the engine or Redis.",
      },
      {
        title: "Caching",
        body: "Redis or the engine's cache keyed by query + filter; dashboard refresh honours the cache timeout.",
      },
      {
        title: "Semantic layer",
        body: "Datasets define metrics and calculated columns, giving analysts a governed model.",
      },
    ],
    code: {
      lang: "bash",
      label: "docker compose",
      source:
        "git clone https://github.com/apache/superset.git\ncd superset\ndocker compose -f docker-compose-non-dev.yml pull\ndocker compose -f docker-compose-non-dev.yml up -d\n\n# http://localhost:8088  (admin / admin)",
    },
    diagram: { kind: "request", active: ["client", "lb", "web1", "db"], caption: "BI over SQL" },
    usedBy: ["Airbnb (origin)", "Netflix", "Twitter"],
    docs: "https://superset.apache.org/docs/intro",
  },
];

// Merge operational failure modes into each profile.
for (const framework of frameworks) {
  const extra = frameworkExtras[framework.slug];
  if (extra) framework.failureModes = extra.failureModes;
}
