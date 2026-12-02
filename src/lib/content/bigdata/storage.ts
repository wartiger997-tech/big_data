import type { Module } from "../types";

export const storage: Module = {
  slug: "storage",
  number: "05",
  title: "Storage Engines",
  blurb:
    "Cassandra's quorum, MongoDB's documents, Redis's eviction and the lakehouse table formats that finally made object storage queryable.",
  accent: "mint",
  lessons: [
    {
      slug: "cassandra",
      title: "Cassandra: quorum and LSM",
      summary:
        "A masterless, partitioned, eventually-consistent store. The partition key is the query plan; quorum is the consistency dial.",
      minutes: 8,
      accent: "green",
      tags: ["Cassandra", "quorum", "LSM"],
      objectives: [
        "Design around partition keys and clustering columns",
        "Explain R + W > N and tunable consistency",
        "Recognise tombstones and compaction strategies",
      ],
      steps: [
        {
          title: "Partition key first, always",
          body:
            "Cassandra hashes the <span class=\"term\">partition key</span> to a token and places replicas on the ring. A query without the partition key is a full cluster scan — forbidden. Clustering columns then order rows <i>within</i> the partition, so your table is really “one partition, sorted”.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Token ring → replicas." },
          changes: ["partition key = hash", "clustering = sort"],
          code: {
            lang: "sql",
            label: "query-first schema",
            source:
              "CREATE TABLE events_by_user (\n  user_id uuid,\n  event_time timestamp,\n  kind text,\n  payload text,\n  PRIMARY KEY (user_id, event_time)\n) WITH CLUSTERING ORDER BY (event_time DESC);\n\nSELECT * FROM events_by_user\nWHERE user_id = 7d3c... LIMIT 50;",
          },
        },
        {
          title: "Quorum: R + W > N",
          body:
            "N is the replication factor. <b>R</b> replicas must answer a read, <b>W</b> a write. If <code>R + W > N</code>, the sets overlap and you get strong-ish consistency. <code>QUORUM</code> for both with N=3 means tolerating one dead node with no loss.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Overlapping read and write quorums." },
          changes: ["N=3", "R=2, W=2", "tolerates 1 failure"],
          code: {
            lang: "sql",
            label: "consistency per query",
            source:
              "CONSISTENCY QUORUM;\nSELECT * FROM events_by_user WHERE user_id = ?;\n\nCONSISTENCY ONE;   -- low latency, may read stale\nCONSISTENCY ALL;   -- blocks if any replica is down",
          },
        },
        {
          title: "LSM writes, tombstones and compaction",
          body:
            "Writes go to a commit log then an in-memory <b>SSTable</b>; flushes and compactions merge them. A delete is a <span class=\"term\">tombstone</span>, not a removal — it must outlive the replicas that might still hold the row. Bad tombstone hygiene causes slow reads and “tombstone overwhelmed” errors.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "SSTables + tombstones." },
          changes: ["commitlog → memtable → SSTable", "gc_grace_seconds"],
          callout: {
            kind: "warn",
            text: "Never use Cassandra as a queue with TTL=1s; tombstones will dominate your read path.",
          },
        },
        {
          title: "Data modelling is the hard part",
          body:
            "Duplicate data per query pattern, use <code>ALLOW FILTERING</code> only as a last resort, and avoid cross-partition transactions. Cassandra rewards denormalisation and punishes “just add an index”.",
          diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "One table per access pattern." },
          changes: ["denormalise", "no ad-hoc queries"],
        },
      ],
      takeaway:
        "Cassandra is a ring of replicas with tunable quorum. Model for the query, set R + W > N, and respect tombstones.",
    },
    {
      slug: "mongodb",
      title: "MongoDB: documents and sharding",
      summary:
        "A document store with flexible schema, replica-set elections and range-based sharding. Great for evolving JSON, awkward for global transactions.",
      minutes: 7,
      accent: "orange",
      tags: ["MongoDB", "documents", "sharding"],
      objectives: [
        "Model embedded vs referenced documents",
        "Explain replica sets and shard keys",
        "Know the limits of cross-shard transactions",
      ],
      steps: [
        {
          title: "Embed when the data is read together",
          body:
            "A document is the unit of atomicity. Embed an order's line items so one read returns the whole order; reference the customer so two orders can share it. The 16 MB document limit and write amplification are the constraints.",
          diagram: { kind: "table", active: ["rs1"], caption: "Document = atomic unit." },
          changes: ["embed → 1 read", "reference → 1 join"],
          code: {
            lang: "javascript",
            label: "document + query",
            source:
              "db.orders.insertOne({\n  _id: 42,\n  customer: { id: 7, name: \"Ada\" },\n  items: [{ sku: \"A1\", qty: 2 }],\n  status: \"paid\"\n});\n\ndb.orders.find({ \"items.sku\": \"A1\" })",
          },
        },
        {
          title: "Replica sets: one primary, N secondaries",
          body:
            "A replica set elects a primary via <span class=\"term\">Raft-like protocol</span>; writes go to the primary and replicate via an oplog. Reads can be routed to secondaries with <code>readPreference</code>, at the cost of staleness. <code>w:majority</code> gives durable writes.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Primary + secondaries." },
          changes: ["primary elected", "oplog = replication"],
          code: {
            lang: "javascript",
            label: "write concern",
            source:
              "db.orders.insertOne(doc, { writeConcern: { w: \"majority\", j: true } });\n\ndb.orders.find({}, { readConcern: \"majority\" });",
          },
        },
        {
          title: "Shard key decides everything",
          body:
            "A shard key splits the keyspace into chunks. <b>Hashed</b> spreads writes evenly but scatters range queries. <b>Ranged</b> keeps locality but can hotspot a growing prefix. Choose for the dominant query, then add secondary indexes (which are local to each shard).",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "Chunks distributed across shards." },
          changes: ["hashed → spread", "ranged → locality"],
          callout: {
            kind: "insight",
            text: "A monotonically increasing shard key is a hotspot generator. Hash it or compose it with a prefix.",
          },
        },
        {
          title: "Transactions are real but local-ish",
          body:
            "MongoDB 4.0+ supports multi-document ACID transactions, including across shards, but they cost latency and cannot be the default for hot paths. Keep the document as the unit of work where possible.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Multi-document transaction." },
          changes: ["ACID since 4.0", "prefer single-doc"],
        },
      ],
      takeaway:
        "MongoDB is a document store with replica-set durability and shard-key partitioning. Embed for reads, hash for spread, and keep transactions small.",
    },
    {
      slug: "redis",
      title: "Redis: cache, eviction and friends",
      summary:
        "An in-memory data structure server. The eviction policy and the cache-aside pattern matter more than the commands.",
      minutes: 6,
      accent: "rose",
      tags: ["Redis", "cache", "eviction"],
      objectives: [
        "Explain cache-aside, write-through and TTLs",
        "Choose an eviction policy",
        "Avoid the thundering herd and hot keys",
      ],
      steps: [
        {
          title: "Cache-aside",
          body:
            "The app reads Redis first; on a miss it reads the database and <b>fills</b> the cache with a TTL. The cache is not the source of truth — losing it is a performance event, not data loss. This is the simplest and most common pattern.",
          diagram: { kind: "cache", active: ["app", "cache", "db"], caption: "Miss → DB → fill." },
          changes: ["read app → cache → db", "TTL + fill"],
          code: {
            lang: "python",
            label: "cache-aside",
            source:
              "key = f\"user:{uid}\"\nval = r.get(key)\nif val is None:\n    val = db.get_user(uid)\n    r.set(key, json.dumps(val), ex=300)   # 5 min TTL\nreturn json.loads(val)",
          },
        },
        {
          title: "Eviction policy is a product choice",
          body:
            "<code>noeviction</code> rejects writes when full. <code>allkeys-lru</code> drops the least recently used. <code>volatile-ttl</code> only evicts keys with a TTL. For a pure cache use <b>allkeys-lru</b>; for a durable store use noeviction and alert on memory.",
          diagram: { kind: "cache", active: ["cache"], caption: "maxmemory + policy." },
          changes: ["allkeys-lru", "volatile-ttl", "noeviction"],
          callout: {
            kind: "warn",
            text: "A cache with no eviction and no TTL is a slow memory leak.",
          },
        },
        {
          title: "Stampedes and hot keys",
          body:
            "When a popular key expires, thousands of requests hit the database at once — a <span class=\"term\">thundering herd</span>. Use a lock (SET NX), request coalescing, or a stale-while-revalidate window. A single hot key can also saturate one shard; replicate it or shard the value.",
          diagram: { kind: "cache", active: ["app", "cache"], caption: "Lock + single-flight." },
          changes: ["+ mutex", "+ jittered TTL", "replicate hot key"],
          code: {
            lang: "python",
            label: "single-flight",
            source:
              "lock = r.set(f\"lock:{key}\", \"1\", nx=True, ex=10)\nif not lock:\n    time.sleep(0.05)\n    return r.get(key)\ntry:\n    val = expensive_load()\n    r.set(key, val, ex=300)\nfinally:\n    r.delete(f\"lock:{key}\")",
          },
        },
        {
          title: "Redis is not a database (usually)",
          body:
            "Persistence (RDB/AOF) trades durability for speed. If losing the last second of data is unacceptable, put a write-behind log in front or use a durable store. Redis is superb at ephemeral state, rate limits, leaderboards and pub/sub.",
          diagram: { kind: "stream", active: ["topic", "c1", "c2"], caption: "Pub/sub is fire-and-forget." },
          changes: ["AOF everysec", "replicas", "don't treat as SoT"],
        },
      ],
      takeaway:
        "Cache-aside with TTLs and LRU eviction covers most needs. Guard against stampedes and remember Redis is usually not the source of truth.",
    },
    {
      slug: "lakehouse",
      title: "Lakehouse: Iceberg, Delta and Hudi",
      summary:
        "Open table formats add ACID, time travel and schema evolution to object storage. The table metadata is the database; the files are the storage.",
      minutes: 8,
      accent: "blue",
      tags: ["Iceberg", "Delta", "lakehouse"],
      objectives: [
        "Explain the metadata → manifest → data file hierarchy",
        "Use time travel and hidden partitioning",
        "Compare Iceberg, Delta and Hudi",
      ],
      steps: [
        {
          title: "A table is a pointer to metadata",
          body:
            "An Iceberg table has a <span class=\"term\">metadata.json</span> with a snapshot list; each snapshot references manifests; manifests list data files with column statistics. A query resolves the snapshot, prunes files by stats, then reads Parquet. No single object is “the table”.",
          diagram: { kind: "warehouse", active: ["raw", "bronze", "silver"], caption: "Metadata layers above the files." },
          changes: ["snapshot → manifest → file"],
          code: {
            lang: "sql",
            label: "Iceberg in Spark",
            source:
              "SELECT * FROM lake.events.snapshots;\n\n-- time travel\nSELECT * FROM lake.events VERSION AS OF 7812345;\n\n-- schema evolution without rewriting\nALTER TABLE lake.events ADD COLUMN device_id string;",
          },
        },
        {
          title: "Hidden partitioning",
          body:
            "With Hive you must filter on <code>dt</code> and remember the column. Iceberg's <b>hidden partitioning</b> derives the partition from a transform of the source column, so <code>ts</code> predicates prune files automatically. No accidental full scans from a missing partition filter.",
          diagram: { kind: "warehouse", active: ["bronze", "silver"], caption: "Partition transform is invisible." },
          changes: ["no dt column", "automatic pruning"],
          callout: {
            kind: "tip",
            text: "Partition by day for the first 90 days, then compact older data into larger files to avoid the small-file tax.",
          },
        },
        {
          title: "ACID on object storage",
          body:
            "Commits are atomic swaps of the metadata pointer, so readers see either the old or new snapshot — never a half-written table. Concurrent writers use optimistic concurrency with a retry. This is what makes S3 safe for multiple engines.",
          diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Atomic metadata swap." },
          changes: ["snapshot isolation", "optimistic retry"],
        },
        {
          title: "Which format?",
          body:
            "<b>Iceberg</b> has the widest engine support and clean hidden partitioning. <b>Delta</b> is the Databricks default with a mature Python/Spark story. <b>Hudi</b> adds upserts and incremental pulls for near-real-time. All three are open; the ecosystem is the differentiator.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Same idea, different defaults." },
          changes: ["Iceberg → openness", "Delta → Spark", "Hudi → upserts"],
          code: {
            lang: "sql",
            label: "compaction + maintenance",
            source:
              "-- Iceberg\nCALL catalog.system.rewrite_data_files(\n  table => 'lake.events',\n  options => map('target-file-size-bytes','536870912'));\n\n-- expire old snapshots\nCALL catalog.system.expire_snapshots(\n  table => 'lake.events', older_than => TIMESTAMP '2024-04-01 00:00:00');",
          },
        },
      ],
      takeaway:
        "A lakehouse is object storage plus an open metadata layer. Snapshots give ACID and time travel; hidden partitioning removes the worst SQL footgun.",
    },
  ],
};