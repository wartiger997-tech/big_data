import type { Accent } from "./types";

export type Level = "warmup" | "core" | "challenge";

export interface Exercise {
  slug: string;
  title: string;
  level: Level;
  minutes: number;
  prompt: string;
  starter: string;
  solution: string;
  hints: string[];
  checkpoints: string[];
}

export interface Track {
  slug: string;
  title: string;
  blurb: string;
  accent: Accent;
  exercises: Exercise[];
}

export const tracks: Track[] = [
  {
    slug: "iitm",
    title: "IIT Madras coursework",
    blurb:
      "Practice problems modelled on the BS Data Science subjects: MAD, Python, DBMS, statistics, machine learning and big-data analytics.",
    accent: "orange",
    exercises: [
      {
        slug: "mad-rest-api",
        title: "MAD: build a paginated events API",
        level: "core",
        minutes: 25,
        prompt:
          "Implement GET /events?country=&limit=&offset= against Postgres. Validate inputs, use parameterised SQL, return {items, next_offset}. Add one pytest that hits the endpoint with a test database.",
        starter:
          "from fastapi import FastAPI, Query, HTTPException\nimport psycopg2\n\napp = FastAPI()\n\n@app.get('/events')\ndef list_events(country: str | None = None, limit: int = 20, offset: int = 0):\n    # TODO: validate limit <= 100, build parameterised SQL\n    ...",
        solution:
          "from fastapi import FastAPI, Query, HTTPException\nimport psycopg2\n\napp = FastAPI()\n\n@app.get('/events')\ndef list_events(country: str | None = None,\n                limit: int = Query(20, ge=1, le=100),\n                offset: int = Query(0, ge=0)):\n    where, params = '', []\n    if country:\n        where = 'WHERE country = %s'\n        params.append(country)\n    params += [limit, offset]\n    with psycopg2.connect(DATABASE_URL) as conn, conn.cursor() as cur:\n        cur.execute(f'SELECT id, user_id, kind FROM events {where} '\n                    'ORDER BY id LIMIT %s OFFSET %s', params)\n        rows = cur.fetchall()\n    return {'items': rows, 'next_offset': offset + len(rows)}",
        hints: [
          "FastAPI's Query(ge=, le=) gives you validation and 422 responses for free.",
          "Never interpolate user input into SQL — build the WHERE clause separately and pass params.",
          "next_offset should be offset + rows returned, not total count.",
        ],
        checkpoints: [
          "limit=1000 returns 422",
          "country filter is parameterised",
          "response contains next_offset",
        ],
      },
      {
        slug: "python-pipeline",
        title: "Python: streaming CSV aggregation",
        level: "warmup",
        minutes: 15,
        prompt:
          "Read a 5 GB CSV line by line (do not load it into memory) and compute the count and mean amount per country. Use only the standard library.",
        starter:
          "import csv\nfrom collections import defaultdict\n\nstats = defaultdict(lambda: [0, 0.0])\n\nwith open('events.csv', newline='', encoding='utf-8') as f:\n    # TODO: iterate, skip malformed rows, accumulate\n    ...",
        solution:
          "import csv\nfrom collections import defaultdict\n\nstats = defaultdict(lambda: [0, 0.0])\n\nwith open('events.csv', newline='', encoding='utf-8') as f:\n    for row in csv.DictReader(f):\n        try:\n            amount = float(row['amount'])\n        except (KeyError, TypeError, ValueError):\n            continue\n        s = stats[row['country']]\n        s[0] += 1\n        s[1] += amount\n\nfor country, (n, total) in stats.items():\n    print(country, n, total / n)",
        hints: [
          "csv.DictReader streams; list(...) would not.",
          "defaultdict avoids checking whether the key exists.",
          "A bare except hides bugs — catch the specific conversion errors.",
        ],
        checkpoints: ["memory stays flat", "malformed rows skipped", "mean = total / count"],
      },
      {
        slug: "dbms-normalise",
        title: "DBMS: normalise a bad schema",
        level: "core",
        minutes: 20,
        prompt:
          "Given ORDERS(id, customer_name, customer_email, items, total), normalise to 3NF. Write the DDL and the query that reconstructs the original row.",
        starter:
          "-- TODO: customers, orders, order_items\nCREATE TABLE orders (\n  id serial PRIMARY KEY,\n  customer_name text,\n  customer_email text,\n  items jsonb,\n  total numeric\n);",
        solution:
          "CREATE TABLE customers (\n  id serial PRIMARY KEY,\n  name text NOT NULL,\n  email text UNIQUE NOT NULL\n);\n\nCREATE TABLE orders (\n  id serial PRIMARY KEY,\n  customer_id int REFERENCES customers(id),\n  created_at timestamptz DEFAULT now()\n);\n\nCREATE TABLE order_items (\n  order_id int REFERENCES orders(id),\n  sku text,\n  qty int CHECK (qty > 0),\n  PRIMARY KEY (order_id, sku)\n);\n\n-- reconstruct\nSELECT o.id, c.name, c.email,\n       jsonb_agg(jsonb_build_object('sku', i.sku, 'qty', i.qty)) AS items,\n       sum(i.qty * p.price) AS total\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN order_items i ON i.order_id = o.id\nJOIN prices p ON p.sku = i.sku\nGROUP BY o.id, c.name, c.email;",
        hints: [
          "customer_email depends on the customer, not the order → separate table.",
          "items is a repeating group → order_items rows.",
          "total is derived; store prices, compute totals.",
        ],
        checkpoints: ["no repeating group", "email unique", "total derived"],
      },
      {
        slug: "stats-ab-test",
        title: "Statistics: design an A/B test",
        level: "core",
        minutes: 20,
        prompt:
          "Baseline conversion is 4%. You want to detect a 0.5pp lift with 80% power at α=0.05. Compute the sample size per arm and state the test.",
        starter:
          "# TODO: two-proportion sample size\n# p1 = 0.04, p2 = 0.045, alpha = 0.05, power = 0.8\n...",
        solution:
          "import math\n\np1, p2 = 0.04, 0.045\nz_a = 1.959963985   # two-sided 0.05\nz_b = 0.841621234   # 80% power\np = (p1 + p2) / 2\n\nn = ((z_a * math.sqrt(2*p*(1-p)) +\n      z_b * math.sqrt(p1*(1-p1) + p2*(1-p2))) / (p2 - p1)) ** 2\n\nprint(math.ceil(n))   # ≈ 4,867 per arm\n# test: two-proportion z-test, two-sided",
        hints: [
          "Use the pooled p for the null standard error.",
          "Power 0.8 → z_b ≈ 0.84.",
          "Round up, and run the test two-sided unless you pre-registered a direction.",
        ],
        checkpoints: ["≈4.9k per arm", "pooled variance", "two-sided"],
      },
      {
        slug: "bigdata-lakehouse",
        title: "Big Data: design the medallion layers",
        level: "challenge",
        minutes: 30,
        prompt:
          "Design the bronze/silver/gold tables for a clickstream on Iceberg. Specify partition transforms, file sizing, compaction and the quality gates between layers.",
        starter:
          "-- TODO: bronze (raw), silver (typed), gold (marts)\nCREATE TABLE bronze.clicks (...)\n...",
        solution:
          "CREATE TABLE bronze.clicks (\n  raw string, ingested_at timestamp\n) USING iceberg;\n\nCREATE TABLE silver.clicks (\n  event_id string, user_id bigint, ts timestamp,\n  country string, url string\n) USING iceberg\nPARTITIONED BY (days(ts));\n\nCREATE TABLE gold.country_daily (\n  day date, country string, clicks bigint\n) USING iceberg\nPARTITIONED BY (months(day));\n\n-- quality gate\nINSERT INTO silver.clicks\nSELECT ... FROM bronze.clicks\nWHERE raw IS NOT NULL\n  AND from_json(raw).event_id IS NOT NULL;\n\nCALL catalog.system.rewrite_data_files(\n  table => 'lake.silver.clicks',\n  options => map('target-file-size-bytes','536870912'));",
        hints: [
          "Bronze is append-only and immutable; never update it.",
          "Partition silver by day(ts) so predicates prune without a dt column.",
          "Gold is small and monthly-partitioned; compact silver weekly.",
        ],
        checkpoints: ["bronze immutable", "days(ts) hidden partition", "compaction scheduled"],
      },
    ],
  },
  {
    slug: "frameworks",
    title: "Framework practice",
    blurb:
      "Build and break real systems: a Kafka consumer group, a Spark aggregation, a Flink window, an HBase key design and a lakehouse table.",
    accent: "blue",
    exercises: [
      {
        slug: "kafka-consumer",
        title: "Kafka: idempotent consumer",
        level: "core",
        minutes: 25,
        prompt:
          "Consume from a topic, write to Postgres, and commit offsets so a crash causes no duplicates and no losses. Explain your commit position.",
        starter:
          "props = {'bootstrap.servers': 'localhost:9092',\n         'group.id': 'billing',\n         'auto.offset.reset': 'earliest',\n         'enable.auto.commit': False}\n# TODO: poll, process, commit",
        solution:
          "from kafka import KafkaConsumer\nimport psycopg2\n\nc = KafkaConsumer('events', **props)\n\nwhile True:\n    batch = c.poll(timeout_ms=500)\n    for tp, records in batch.items():\n        for r in records:\n            with psycopg2.connect(DATABASE_URL) as conn:\n                with conn.cursor() as cur:\n                    cur.execute(\n                        'INSERT INTO events(event_id, payload) VALUES (%s,%s) '\n                        'ON CONFLICT (event_id) DO NOTHING',\n                        (r.key.decode(), r.value.decode()))\n        c.commit({tp: records[-1].offset + 1})   # after the write",
        hints: [
          "Commit after the side effect for at-least-once.",
          "ON CONFLICT DO NOTHING makes the replay harmless.",
          "Commit the last processed offset + 1.",
        ],
        checkpoints: ["commit after write", "unique event_id", "no auto-commit"],
      },
      {
        slug: "spark-skew",
        title: "Spark: fix a skewed join",
        level: "challenge",
        minutes: 30,
        prompt:
          "A join produces one 80 GB task because 30% of rows have user_id = null. Fix it without dropping the nulls and explain the plan change.",
        starter:
          "df = spark.read.parquet('s3://lake/events')\ndim = spark.read.parquet('s3://lake/users')\n\nout = df.join(dim, 'user_id').groupBy('country').count()\n# TODO: handle skew",
        solution:
          "from pyspark.sql.functions import coalesce, lit, rand\n\n# 1. salt only the hot key\nsalt = (rand() * 8).cast('int')\nhot = df.filter('user_id IS NULL') \\\n       .withColumn('salt', salt) \\\n       .withColumn('join_key', lit('__hot__'))\n\nnormal = df.filter('user_id IS NOT NULL') \\\n           .withColumn('salt', lit(0)) \\\n           .withColumn('join_key', coalesce('user_id', lit('')))\n\ndim2 = dim.withColumn('salt', lit(0)) \\\n          .withColumn('join_key', coalesce('user_id', lit('')))\n\nout = (normal.unionByName(hot)\n       .join(dim2, ['join_key', 'salt'])\n       .groupBy('country').count())",
        hints: [
          "Salting multiplies the hot key by the salt cardinality.",
          "The dimension must be replicated per salt value.",
          "AQE skew join handles simpler cases automatically.",
        ],
        checkpoints: ["nulls preserved", "salt 0–7", "no single 80 GB task"],
      },
      {
        slug: "flink-window",
        title: "Flink: dedupe with state",
        level: "core",
        minutes: 25,
        prompt:
          "Implement a KeyedProcessFunction that drops duplicate event_ids per tenant using ValueState, with a 24 h TTL.",
        starter:
          "class Dedup extends KeyedProcessFunction<String, Event, Event> {\n  // TODO: ValueState<Boolean> + TTL\n  ...\n}",
        solution:
          "public class Dedup extends KeyedProcessFunction<String, Event, Event> {\n  private transient ValueState<Boolean> seen;\n\n  @Override\n  public void open(Configuration c) {\n    ValueStateDescriptor<Boolean> d =\n      new ValueStateDescriptor<>(\"seen\", Boolean.class);\n    d.enableTimeToLive(StateTtlConfig\n      .newBuilder(Time.hours(24))\n      .setUpdateType(UpdateType.OnCreateAndWrite)\n      .build());\n    seen = getRuntimeContext().getState(d);\n  }\n\n  @Override\n  public void processElement(Event e, Context ctx, Collector<Event> out)\n      throws Exception {\n    if (seen.value() == null) {\n      seen.update(true);\n      out.collect(e);\n    }\n  }\n}",
        hints: [
          "Key by tenant + event_id, not tenant alone.",
          "State TTL is enforced during compaction, not instantly.",
          "ValueState is per key and fault-tolerant via checkpoints.",
        ],
        checkpoints: ["key includes event_id", "TTL 24 h", "state checkpointed"],
      },
      {
        slug: "hbase-key",
        title: "HBase: design a hotspot-free key",
        level: "core",
        minutes: 20,
        prompt:
          "You need the last 50 events per user, written at 50k/s with monotonically increasing timestamps. Design the row key and the read path.",
        starter:
          "// TODO: row key + scan\nbyte[] row = ...;\nPut p = new Put(row);",
        solution:
          "// write: salt + user + inverted timestamp\nint salt = Math.abs(user.hashCode()) % 32;\nlong inv = Long.MAX_VALUE - ts;\nbyte[] row = Bytes.add(Bytes.toBytes(salt),\n                      Bytes.toBytes(user),\n                      Bytes.toBytes(inv));\n\n// read: prefix scan over the salt bucket\nScan s = new Scan(Bytes.toBytes(salt));\ns.withStartRow(Bytes.add(Bytes.toBytes(salt),\n                         Bytes.toBytes(user)));\ns.setLimit(50);   // newest first because ts is inverted",
        hints: [
          "Salting spreads writes across regions.",
          "Inverting the timestamp makes newest-first a forward scan.",
          "Store user_id in the key; no secondary index needed for this access.",
        ],
        checkpoints: ["salt prefix", "inverted ts", "limit 50 scan"],
      },
      {
        slug: "iceberg-compaction",
        title: "Iceberg: tame small files",
        level: "challenge",
        minutes: 25,
        prompt:
          "A streaming job writes 2 GB of Parquet every minute. Design the compaction and snapshot-expiry schedule, and state the trade-off.",
        starter:
          "-- TODO: rewrite_data_files + expire_snapshots\nCALL ...;",
        solution:
          "-- hourly compaction, target 512 MB files\nCALL catalog.system.rewrite_data_files(\n  table => 'lake.events',\n  options => map(\n    'target-file-size-bytes','536870912',\n    'min-input-files','8'));\n\n-- expire snapshots older than 3 days, keep 1 per day\nCALL catalog.system.expire_snapshots(\n  table => 'lake.events',\n  older_than => now() - interval '3' day);\n\n-- remove orphan files weekly\nCALL catalog.system.remove_orphan_files(\n  table => 'lake.events',\n  older_than => now() - interval '7' day);",
        hints: [
          "Compact where files are small, not the whole table every time.",
          "Expiring snapshots breaks time travel older than the threshold.",
          "Orphan cleanup must run after expiry, never before.",
        ],
        checkpoints: ["512 MB target", "3-day expiry", "orphan cleanup weekly"],
      },
    ],
  },
  {
    slug: "internals",
    title: "Framework internals",
    blurb:
      "Go under the hood: HDFS block placement, the MapReduce shuffle, Spark lineage, Kafka ISR, Flink checkpoints and Iceberg metadata.",
    accent: "violet",
    exercises: [
      {
        slug: "hdfs-placement",
        title: "HDFS: reason about block placement",
        level: "core",
        minutes: 15,
        prompt:
          "A 512 MB file with 128 MB blocks and replication 3 spans two racks. Which DataNodes hold which blocks, and what happens when one DataNode dies?",
        starter:
          "# rack1: dn1, dn2\n# rack2: dn3, dn4\n# TODO: block → replicas",
        solution:
          "block 0: dn1 (rack1), dn2 (rack1), dn3 (rack2)\nblock 1: dn2 (rack1), dn3 (rack2), dn4 (rack2)\nblock 2: dn1 (rack1), dn4 (rack2), dn3 (rack2)\n\n# dn1 dies:\n# block 0 loses one replica → re-replicated to dn4\n# block 2 loses one replica → re-replicated to dn2\n# reads continue from dn2/dn3; NameNode marks under-replicated",
        hints: [
          "Policy: one local-rack, one remote-rack, one different remote-rack.",
          "The NameNode only stores the block map.",
          "Re-replication is automatic and rack-aware.",
        ],
        checkpoints: ["3 replicas", "2 racks", "under-replicated → re-replicate"],
      },
      {
        slug: "shuffle-cost",
        title: "MapReduce: account for the shuffle",
        level: "warmup",
        minutes: 15,
        prompt:
          "10 mappers × 100 MB output, 20 reducers. Estimate shuffle write, network and read volume, and name one combiner win.",
        starter:
          "# map output 10 × 100 MB = 1 GB\n# TODO: write / network / read",
        solution:
          "write:   1 GB to local disk (partitioned + sorted)\nnetwork: 1 GB across the cluster\nread:    1 GB merged per reducer\n\n# combiner: word count pre-aggregates locally\n# 1 GB → ~20 MB → 50× less shuffle\n# requirement: commutative + associative",
        hints: [
          "Every reducer fetches from every mapper.",
          "Shuffle volume is independent of reducer count.",
          "A combiner is a local reducer.",
        ],
        checkpoints: ["1 GB each way", "combiner 50×", "associative"],
      },
      {
        slug: "spark-lineage",
        title: "Spark: predict recomputation",
        level: "core",
        minutes: 20,
        prompt:
          "A job does read → map → filter → groupBy → cache → count. One executor dies mid-stage. What is recomputed, and how does checkpoint change it?",
        starter:
          "# TODO: which stages rerun?\n# read → map → filter → groupBy → cache → count",
        solution:
          "# cache is lost with the executor\n# Spark recomputes the cached partition from lineage:\n#   groupBy → filter → map → read\n# the shuffle map output may still exist if the shuffle service is external\n\n# with checkpoint before groupBy:\n#   lineage is truncated → only the groupBy stage reruns\n# trade-off: one extra full write to HDFS/S3",
        hints: [
          "Cache is not a checkpoint.",
          "External shuffle service preserves map output.",
          "Checkpoint writes to durable storage and cuts lineage.",
        ],
        checkpoints: ["cache lost", "lineage replay", "checkpoint truncates"],
      },
      {
        slug: "kafka-isr",
        title: "Kafka: choose acks and min.insync",
        level: "core",
        minutes: 15,
        prompt:
          "RF=3, min.insync.replicas=2, acks=all. One broker is down. Can a write succeed? What if the leader is the one that died?",
        starter:
          "# TODO: write availability under failure\n# RF=3, min.insync=2, acks=all",
        solution:
          "# one follower down: ISR = 2 → write succeeds\n# leader down: controller elects a new leader from ISR (2 members)\n#          → write succeeds after failover\n# two brokers down: ISR = 1 < min.insync → producer gets NOT_ENOUGH_REPLICAS\n# acks=1 would succeed but can lose data on leader crash",
        hints: [
          "acks=all waits for the ISR, not all replicas.",
          "min.insync is checked at write time.",
          "Unclean leader election trades durability for availability.",
        ],
        checkpoints: ["ISR=2 ok", "ISR=1 blocked", "acks=1 lossy"],
      },
      {
        slug: "flink-checkpoint",
        title: "Flink: explain a checkpoint",
        level: "challenge",
        minutes: 20,
        prompt:
          "Barriers are injected at the source every 30 s. A backpressured operator takes 4 minutes to align. What happens, and what is unaligned checkpointing?",
        starter:
          "# TODO: aligned vs unaligned\n# barrier travel time > checkpoint timeout",
        solution:
          "# aligned: barriers wait for all inputs → checkpoint takes 4 min\n#           > timeout → checkpoint fails, state grows\n# unaligned: snapshot in-flight buffers with the barrier\n#           → fast checkpoint under backpressure\n# cost: larger state, and cannot be used with some sinks\n\nenv.getCheckpointConfig().enableUnalignedCheckpoints();",
        hints: [
          "Alignment is the slow part, not serialisation.",
          "Unaligned captures buffers, not just state.",
          "Exactly-once sinks may require aligned checkpoints.",
        ],
        checkpoints: ["aligned waits", "unaligned snapshots buffers", "larger state"],
      },
      {
        slug: "iceberg-metadata",
        title: "Iceberg: trace a query",
        level: "core",
        minutes: 20,
        prompt:
          "A query filters ts between two days. List the metadata objects touched and the pruning that happens at each level.",
        starter:
          "# TODO: metadata.json → snapshot → manifest list → manifests → files",
        solution:
          "1. metadata.json → current snapshot id\n2. snapshot → manifest list (one entry per manifest)\n3. manifest list → partition stats → skip whole manifests\n4. manifest → data file min/max ts → skip row groups/files\n5. read surviving Parquet row groups\n\n# hidden partition days(ts) means no dt predicate is needed",
        hints: [
          "Each level prunes more.",
          "Manifest lists carry partition bounds.",
          "Files carry column min/max.",
        ],
        checkpoints: ["5 levels", "partition pruning", "row-group skipping"],
      },
    ],
  },
];

export function getTrack(slug: string) {
  return tracks.find((t) => t.slug === slug);
}

export function getExercise(trackSlug: string, slug: string) {
  const track = getTrack(trackSlug);
  const exercise = track?.exercises.find((e) => e.slug === slug);
  return track && exercise ? { track, exercise } : undefined;
}

export const totalExercises = tracks.reduce((n, t) => n + t.exercises.length, 0);