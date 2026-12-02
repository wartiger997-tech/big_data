import type { FailureMode } from "./types";

/** Extra operational depth merged into each framework profile. */
export const frameworkExtras: Record<string, { failureModes: FailureMode[] }> = {
  hadoop: {
    failureModes: [
      { title: "NameNode heap exhaustion", body: "Too many blocks/files fill the heap and writes stop. Compact small files, raise heap, or move to HDFS HA with a larger journal." },
      { title: "Stale DataNodes", body: "A DataNode that stops heartbeating is marked dead after 10 minutes; its blocks are re-replicated, which can saturate the network." },
      { title: "Unbalanced cluster", body: "New or empty DataNodes receive no blocks until the balancer runs. Run `hdfs balancer` after expansion." },
    ],
  },
  spark: {
    failureModes: [
      { title: "Executor OOM", body: "A wide join or hot key exceeds execution memory. Fix skew and layout first; raising memory only delays the failure." },
      { title: "Driver OOM", body: "Broadcast too large, collect() on a huge dataset, or too many partitions. The driver is a single point of failure." },
      { title: "Shuffle fetch failure", body: "An executor dies and its shuffle files vanish. External shuffle service or dynamic allocation with proper config prevents recompute storms." },
    ],
  },
  kafka: {
    failureModes: [
      { title: "Consumer lag growth", body: "Processing is slower than production. Scale consumers up to the partition count, optimise the sink, or add partitions (with a key-reshuffle cost)." },
      { title: "ISR shrink below min.insync", body: "Writes are rejected with NOT_ENOUGH_REPLICAS. Restore replicas or temporarily relax the producer acks — never disable replication permanently." },
      { title: "Rebalance storm", body: "Frequent membership changes stop the group. Use static membership, cooperative assignment and sane session timeouts." },
    ],
  },
  flink: {
    failureModes: [
      { title: "Checkpoint timeout", body: "Backpressure prevents barrier alignment. Enable unaligned checkpoints, fix the slow sink, or raise the timeout — in that order." },
      { title: "State too large", body: "Key cardinality × window duration exceeds disk. Add TTLs, shorten windows, or rekey." },
      { title: "Watermark stalls", body: "One idle partition holds back the global watermark. Use `withIdleness` so idle inputs stop blocking event time." },
    ],
  },
  hive: {
    failureModes: [
      { title: "Metastore overload", body: "Thousands of partitions and concurrent queries exhaust the RDBMS. Cache clients, batch partition creation, and prune." },
      { title: "Small-file scan", body: "A partition with 10,000 tiny files makes planning slower than reading. Compact into ORC/Parquet." },
      { title: "Schema drift", body: "Files written with a new schema are read with the table's old schema. Use schema evolution or a view per version." },
    ],
  },
  hbase: {
    failureModes: [
      { title: "Region hotspot", body: "Sequential keys send all writes to one RegionServer. Salt or hash the key and split hot regions." },
      { title: "Tombstone overload", body: "Too many deletes/versions make scans slow. Set TTL and versions, and schedule major compaction." },
      { title: "Region in transition", body: "A region stuck opening/closing blocks reads. Check the master log and the WAL replay; restart the RegionServer if needed." },
    ],
  },
  cassandra: {
    failureModes: [
      { title: "Unbounded partition", body: "A hot partition grows to hundreds of MB and reads time out. Bucket the partition key." },
      { title: "Compaction backlog", body: "Pending compactions grow and read latency climbs. Switch strategy or add capacity; do not just restart." },
      { title: "Tombstone scan", body: "A query touches many tombstones and aborts. Rewrite the model to avoid deletes or use a time-window compaction strategy." },
    ],
  },
  mongodb: {
    failureModes: [
      { title: "Document too large", body: "An unbounded array crosses 16 MB and writes fail. Split the array into a separate collection." },
      { title: "Chunk migration", body: "A new shard or an unbalanced key moves chunks and consumes I/O. Pre-split chunks and choose a stable shard key." },
      { title: "Election flapping", body: "A secondary with a high heartbeat latency triggers repeated elections. Stabilise the network or adjust timeouts." },
    ],
  },
  redis: {
    failureModes: [
      { title: "Big-key latency", body: "A single large value blocks the event loop. Split it, use SCAN, and monitor `--bigkeys`." },
      { title: "Eviction storm", body: "maxmemory is too low for the working set and every write evicts. Raise memory or reduce TTLs." },
      { title: "Split brain", body: "A network partition creates two primaries. Use Sentinel/Cluster with a quorum and `min-replicas-to-write`." },
    ],
  },
  iceberg: {
    failureModes: [
      { title: "Commit conflict", body: "Two writers swap the metadata pointer simultaneously. The loser retries; if conflicts persist, batch commits or partition the write path." },
      { title: "Metadata bloat", body: "Too many manifests/snapshots slow planning. Rewrite manifests and expire snapshots." },
      { title: "Orphan files", body: "Failed writes leave files no snapshot references. Run `remove_orphan_files` after expiry, never before." },
    ],
  },
  trino: {
    failureModes: [
      { title: "Query OOM", body: "A join or aggregation exceeds the memory limit and the query is killed. Increase memory, broadcast a smaller side, or pre-aggregate." },
      { title: "Coordinator overload", body: "Too many concurrent queries or a large plan. Use resource groups and queue limits." },
      { title: "Connector latency", body: "S3 request rate or a slow external DB dominates. Partition pruning, caching and file sizing are the levers." },
    ],
  },
  airflow: {
    failureModes: [
      { title: "Scheduler deadlock", body: "A task holds a slot while waiting on a sensor that needs a slot. Use reschedule mode and separate pools." },
      { title: "Backfill overload", body: "A large catchup floods the queue. Set catchup=False and backfill in explicit date ranges." },
      { title: "Duplicate side effects", body: "A retry re-appends rows. Make tasks idempotent with partition overwrite or upsert." },
    ],
  },
  docker: {
    failureModes: [
      { title: "Layer cache miss", body: "COPY before dependency install invalidates the cache on every change. Copy manifests first, install, then copy source." },
      { title: "Container OOM", body: "The JVM heap exceeds the container limit. Set -Xmx below the limit and leave off-heap headroom." },
      { title: "Stale image", body: "`:latest` hides which code is running. Tag by digest and record it in the deployment." },
    ],
  },
  kubernetes: {
    failureModes: [
      { title: "CrashLoopBackOff", body: "The process exits at startup. Check `kubectl logs --previous` and the readiness probe." },
      { title: "ImagePullBackOff", body: "Wrong registry credentials or tag. Verify the image digest and the imagePullSecret." },
      { title: "Node pressure eviction", body: "Requests are too low and the node is overcommitted. Set realistic requests and add headroom." },
    ],
  },
  prometheus: {
    failureModes: [
      { title: "Cardinality explosion", body: "A user-id label creates millions of series and the TSDB collapses. Keep labels bounded." },
      { title: "Scrape target down", body: "The exporter is unreachable and the series goes stale. Alert on `up == 0`." },
      { title: "Remote write backlog", body: "The long-term store cannot keep up. Batch, compress and scale the receiver." },
    ],
  },
  "delta-lake": {
    failureModes: [
      { title: "Log bloat", body: "Many small commits create thousands of JSON log entries. Trigger checkpoints and `OPTIMIZE`." },
      { title: "Concurrent write conflict", body: "Two writers modify the same partitions. Use optimistic retries or separate the write paths." },
      { title: "Vacuum data loss", body: "Vacuum with a retention shorter than the longest reader deletes files still in use. Keep retention above the max query time." },
    ],
  },
  nifi: {
    failureModes: [
      { title: "Queue backpressure", body: "A full queue pauses upstream processors. Add capacity or slow the source; the flow is protecting itself." },
      { title: "Provenance growth", body: "Every mutation creates a provenance event and the repository fills. Set a retention policy." },
      { title: "Processor thread starvation", body: "A blocking processor consumes its thread pool. Use a dedicated pool or an async processor." },
    ],
  },
  superset: {
    failureModes: [
      { title: "Slow dashboard", body: "The engine scans too much. Add partition filters, cache results, and pre-aggregate the dataset." },
      { title: "Metadata DB loss", body: "Dashboards and users disappear. Back up Postgres and test the restore." },
      { title: "Query timeout", body: "A long query exhausts the engine queue. Set per-role database permissions and resource groups." },
    ],
  },
};