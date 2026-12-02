import type { Module } from "../types";

export const hadoop: Module = {
  slug: "hadoop",
  number: "02",
  title: "Hadoop & HDFS",
  blurb:
    "The original big-data stack: a filesystem that hides distribution, a query engine that embraces it, and a resource manager that keeps the cluster honest.",
  accent: "orange",
  lessons: [
    {
      slug: "hdfs",
      title: "HDFS: blocks, NameNode, replication",
      summary:
        "A filesystem with a 128 MB block, one metadata brain and three copies of everything. Understanding those three facts explains all of HDFS.",
      minutes: 9,
      accent: "orange",
      tags: ["HDFS", "NameNode", "blocks"],
      objectives: [
        "Describe the NameNode / DataNode split",
        "Explain block placement and rack awareness",
        "Reason about NameNode memory and HA",
      ],
      steps: [
        {
          title: "A file is a list of blocks",
          body:
            "HDFS does not store a 400 TB file as one object. It cuts it into <span class=\"term\">128 MB blocks</span> (configurable), and each block is an independent unit of placement, replication and failure. The NameNode stores only the mapping <code>file → blocks → DataNodes</code>.",
          diagram: { kind: "cluster", active: ["client", "nn"], caption: "The client asks the NameNode where blocks live." },
          changes: ["file → blocks", "128 MB default", "metadata in RAM"],
          code: {
            lang: "bash",
            label: "inspect the cluster",
            source:
              "hdfs dfsadmin -report | head -30\nhdfs fsck / -files -blocks -locations | head -20\nhdfs getconf -confKey dfs.blocksize",
          },
        },
        {
          title: "The NameNode is the brain (and the bottleneck)",
          body:
            "Every open, close and block report goes through one process. It keeps the entire namespace in RAM — roughly <b>150 bytes per block</b> — so 100 million blocks need ~15 GB of heap. This is why HDFS prefers many large files over many small ones.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3", "dn4"], caption: "Heartbeats every 3 s; block reports every 6 h." },
          changes: ["1 NameNode", "~150 B/block", "small-file tax"],
          callout: {
            kind: "warn",
            text: "The NameNode is a single point of failure unless you run NameNode HA with a shared edit log and ZooKeeper.",
          },
        },
        {
          title: "Replication and rack awareness",
          body:
            "Default replication is 3. The placement policy is <b>one copy on the local rack, one on a remote rack, one on a different remote rack</b> — enough to survive a rack switch dying without wasting three full copies of bandwidth. Writes stream a pipeline: client → DN1 → DN2 → DN3.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3"], caption: "A write pipeline of three DataNodes." },
          changes: ["dfs.replication=3", "rack-aware", "pipeline write"],
          code: {
            lang: "xml",
            label: "hdfs-site.xml",
            source:
              "<property>\n  <name>dfs.replication</name>\n  <value>3</value>\n</property>\n<property>\n  <name>dfs.blocksize</name>\n  <value>134217728</value>  <!-- 128 MB -->\n</property>\n<property>\n  <name>dfs.namenode.name.dir</name>\n  <value>file:///data/hdfs/nn</value>\n</property>",
          },
        },
        {
          title: "Reading and writing",
          body:
            "A read asks the NameNode for block locations, then reads the closest replica directly from a DataNode. A write allocates a block, builds a pipeline of DataNodes, and only acks when all replicas are flushed. A failed DataNode is removed from the pipeline and the block is re-replicated.",
          diagram: { kind: "cluster", active: ["client", "dn1", "dn3"], caption: "Read path bypasses the NameNode for bytes." },
          changes: ["read: metadata then bytes", "write: pipeline + ack"],
        },
        {
          title: "When to use it (and when not to)",
          body:
            "HDFS is excellent for <b>large sequential scans</b> and terrible for <b>low-latency random reads</b> or constant small-file writes. That gap is exactly what HBase, Cassandra and object storage were built to fill.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Random access wants a different engine." },
          changes: ["✓ batch scans", "✗ random reads", "✗ tiny files"],
          callout: {
            kind: "insight",
            text: "Modern stacks often replace HDFS with S3 + Iceberg, keeping the block-and-replication ideas but moving the NameNode to a managed table service.",
          },
        },
      ],
      takeaway:
        "HDFS is a block store with a metadata brain. Large sequential reads are its home turf; random access and small files are not.",
    },
    {
      slug: "mapreduce",
      title: "MapReduce: the shuffle is the algorithm",
      summary:
        "Map, shuffle, reduce. The framework is simple; the shuffle — sorting and moving intermediate keys — is where all the cost and all the performance live.",
      minutes: 8,
      accent: "green",
      tags: ["MapReduce", "shuffle", "batch"],
      objectives: [
        "Write the map/shuffle/reduce mental model",
        "Explain why the shuffle dominates runtime",
        "Recognise combiner and partitioner tuning",
      ],
      steps: [
        {
          title: "Map: emit (key, value) pairs",
          body:
            "The mapper runs <i>next to a block</i> and emits zero or more pairs. It is stateless and side-effect free by contract, which is what lets the framework retry it on another machine after a failure.",
          diagram: { kind: "pipeline", active: ["source", "stage1"], caption: "Map runs locally, per block." },
          changes: ["map: (k,v) → [(k,v)]"],
          code: {
            lang: "java",
            label: "word count mapper",
            source:
              "public void map(Object key, Text value, Context ctx) {\n  for (String w : value.toString().split(\"\\\\s+\"))\n    ctx.write(new Text(w), ONE);\n}",
          },
        },
        {
          title: "Shuffle: partition, sort, merge",
          body:
            "The framework partitions by <code>hash(key) % numReducers</code>, sorts each partition by key, and merges the spills into one sorted stream per reducer. This is <span class=\"term\">the shuffle</span>: a full disk-to-disk, network-wide sort. It is usually 60–80% of a MapReduce job's wall clock.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "All mappers feed all reducers." },
          changes: ["partition → sort → merge", "network + disk bound"],
          callout: {
            kind: "insight",
            text: "If a MapReduce job is slow, look at the shuffle before you look at your map function.",
          },
        },
        {
          title: "Reduce: group and aggregate",
          body:
            "The reducer receives keys in sorted order with an iterator over values. It can stream the group instead of buffering it — the classic memory bug is calling <code>values.toArray()</code> on a hot key.",
          diagram: { kind: "pipeline", active: ["stage2", "stage3"], caption: "One sorted group at a time." },
          changes: ["reduce: (k, iterable) → [(k,v)]"],
          code: {
            lang: "java",
            label: "word count reducer",
            source:
              "public void reduce(Text key, Iterable<IntWritable> values, Context ctx) {\n  int sum = 0;\n  for (IntWritable v : values) sum += v.get();\n  ctx.write(key, new IntWritable(sum));\n}",
          },
        },
        {
          title: "Combiner: pre-aggregate on the mapper",
          body:
            "Because the same key can appear in many blocks, a <span class=\"term\">combiner</span> runs the reducer logic locally before the shuffle. For word count it cuts network traffic by orders of magnitude. It must be commutative and associative — it is an optimisation, not a correctness tool.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Local pre-aggregation shrinks the shuffle." },
          changes: ["− 90% shuffle bytes", "must be associative"],
          code: {
            lang: "java",
            label: "combiner = reducer class",
            source: "job.setCombinerClass(IntSumReducer.class);\njob.setPartitionerClass(HashPartitioner.class);\njob.setNumReduceTasks(24);",
          },
        },
      ],
      takeaway:
        "MapReduce is a distributed sort with a user function on each side. Tune the shuffle, not the loop.",
    },
    {
      slug: "yarn",
      title: "YARN: the cluster operating system",
      summary:
        "YARN turns a rack of Linux boxes into one pool of CPU and memory, then hands out containers. It is the reason Hadoop can run more than MapReduce.",
      minutes: 7,
      accent: "violet",
      tags: ["YARN", "scheduler", "containers"],
      objectives: [
        "Describe the ResourceManager / NodeManager split",
        "Explain containers and the ApplicationMaster",
        "Compare FIFO, Capacity and Fair schedulers",
      ],
      steps: [
        {
          title: "Two daemons, one pool",
          body:
            "The <span class=\"term\">ResourceManager</span> tracks capacity and arbitrates; each <span class=\"term\">NodeManager</span> reports the health of one machine and launches containers. The RM is itself a pair (active + standby) sharing state in ZooKeeper.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2"], caption: "RM arbitrates; NodeManagers launch." },
          changes: ["RM: global", "NM: per node"],
        },
        {
          title: "The ApplicationMaster is the per-job boss",
          body:
            "For every job, YARN starts an <span class=\"term\">ApplicationMaster</span> in a container. The AM negotiates more containers from the RM and then runs the actual tasks. This is what makes YARN multi-tenant: each job gets its own allocator.",
          diagram: { kind: "request", active: ["client", "lb", "web1", "web2"], caption: "AM = per-application scheduler." },
          changes: ["1 AM per job", "AM requests containers"],
          code: {
            lang: "bash",
            label: "submit and inspect",
            source:
              "yarn jar hadoop-mapreduce-examples-3.3.6.jar wordcount \\\n  /input /output\n\nyarn application -list -appStates RUNNING\nyarn logs -applicationId application_1712345678901_0004",
          },
        },
        {
          title: "Scheduling policy is a product decision",
          body:
            "<b>FIFO</b> is fair only for one job. <b>Capacity</b> gives each team a guaranteed queue with elastic borrowing. <b>Fair</b> shares capacity equally over time. The right choice depends on whether you need guarantees or utilisation.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Queues partition the same physical pool." },
          changes: ["FIFO → simple", "Capacity → guarantees", "Fair → utilisation"],
          callout: {
            kind: "tip",
            text: "In Kubernetes the same ideas reappear as requests, limits, namespaces and PriorityClasses.",
          },
        },
        {
          title: "Containers and memory math",
          body:
            "A container is a cgroup with a memory limit and a CPU share. YARN subtracts the NodeManager's own footprint, then rounds to the allocation unit. Over-requesting memory wastes the cluster; under-requesting gets the container killed by the kernel OOM killer.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Fixed partitions of a shared pool." },
          changes: ["yarn.nm.memory-mb", "yarn.scheduler.minimum-allocation-mb"],
        },
      ],
      takeaway:
        "YARN is a distributed scheduler: one global arbitrator, per-node agents, and a per-job ApplicationMaster that asks for containers.",
    },
    {
      slug: "hive",
      title: "Hive: SQL on files",
      summary:
        "Hive puts a table-shaped view over HDFS files and a metastore over the schema. It is the bridge that let SQL people use Hadoop.",
      minutes: 7,
      accent: "mint",
      tags: ["Hive", "metastore", "SQL"],
      objectives: [
        "Explain schema-on-read and the metastore",
        "Distinguish managed from external tables",
        "Know why partitions and ORC matter",
      ],
      steps: [
        {
          title: "Schema lives in a database, not the files",
          body:
            "Hive's <span class=\"term\">metastore</span> stores table definitions, column types, partition values and file locations in a relational DB. The files themselves stay untouched — that is <b>schema-on-read</b>. Change the schema and old files are reinterpreted, not rewritten.",
          diagram: { kind: "warehouse", active: ["bronze", "silver"], caption: "Files stay raw; the metastore holds meaning." },
          changes: ["metastore = schema", "files = bytes"],
          code: {
            lang: "sql",
            label: "external table over Parquet",
            source:
              "CREATE EXTERNAL TABLE events (\n  user_id BIGINT,\n  ts TIMESTAMP,\n  country STRING,\n  props MAP<STRING,STRING>\n)\nPARTITIONED BY (dt STRING)\nSTORED AS PARQUET\nLOCATION 's3://lake/events/';",
          },
        },
        {
          title: "Partitions are directories",
          body:
            "A partition is a directory (<code>dt=2024-05-01/</code>) plus a metastore entry. A pruned query reads one directory instead of the whole table. Too many partitions is the small-file problem wearing a new hat — the metastore becomes the bottleneck.",
          diagram: { kind: "warehouse", active: ["raw", "bronze"], caption: "Partition pruning avoids full scans." },
          changes: ["partition = dir", "prune before read"],
          callout: {
            kind: "warn",
            text: "10,000 partitions × 1 KB files will make the metastore unhappy. Compact to Parquet first.",
          },
        },
        {
          title: "Managed vs external",
          body:
            "A <b>managed</b> table owns its data: <code>DROP TABLE</code> deletes files. An <b>external</b> table only owns metadata: dropping it leaves S3 untouched. In a lakehouse, almost everything should be external.",
          diagram: { kind: "table", active: ["master", "rs1"], caption: "Metadata ownership is the real difference." },
          changes: ["managed → data dies", "external → data stays"],
        },
        {
          title: "File format is the performance knob",
          body:
            "Text is splittable but fat. <span class=\"term\">ORC</span> and Parquet are columnar, compressed and predicate-pushdown friendly: a query touching 3 of 50 columns reads ~6% of the bytes. Hive's vectorised reader then processes batches of 1,024 rows in tight loops.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Columnar scans skip what you did not ask for." },
          changes: ["text → 1×", "ORC → 4–8×", "pushdown → less I/O"],
          code: {
            lang: "sql",
            label: "tune the session",
            source:
              "SET hive.exec.dynamic.partition.mode=nonstrict;\nSET hive.vectorized.execution.enabled=true;\nSET hive.exec.parallel=true;\n\nINSERT OVERWRITE TABLE events PARTITION (dt='2024-05-01')\nSELECT user_id, ts, country, props FROM staging_events;",
          },
        },
      ],
      takeaway:
        "Hive is a metastore plus a file format convention. Get partitions and ORC right and it is fast; ignore them and it is a slow scan.",
    },
    {
      slug: "hbase",
      title: "HBase: random reads at scale",
      summary:
        "A sparse, sorted, wide-column store on top of HDFS. HBase is what you reach for when a key-value lookup must stay in single-digit milliseconds at petabyte scale.",
      minutes: 8,
      accent: "rose",
      tags: ["HBase", "LSM", "wide column"],
      objectives: [
        "Model data around row keys and column families",
        "Explain regions, MemStore and HFile compaction",
        "Avoid hotspotting and unbounded cell versions",
      ],
      steps: [
        {
          title: "Everything is sorted by row key",
          body:
            "A table is a sorted map: <code>row key → column family → qualifier → cell</code>. Rows are grouped into <span class=\"term\">regions</span> by key range and served by RegionServers. Because the key is the only index, <b>your access pattern is your schema</b>.",
          diagram: { kind: "table", active: ["client", "rs1"], caption: "Row key lookup goes to exactly one region." },
          changes: ["sorted map", "region = key range"],
          code: {
            lang: "java",
            label: "put and get",
            source:
              "Put p = new Put(Bytes.toBytes(\"user:42\"));\np.addColumn(Bytes.toBytes(\"profile\"), Bytes.toBytes(\"city\"),\n          Bytes.toBytes(\"Chennai\"));\ntable.put(p);\n\nGet g = new Get(Bytes.toBytes(\"user:42\"));\ng.addFamily(Bytes.toBytes(\"profile\"));\nResult r = table.get(g);",
          },
        },
        {
          title: "Writes hit memory, reads merge files",
          body:
            "A write lands in the region's <span class=\"term\">MemStore</span> and an append-only WAL. When the MemStore fills, it is flushed to an immutable <b>HFile</b>. A read may need to merge the MemStore with several HFiles, so <span class=\"term\">compaction</span> rewrites and de-duplicates them in the background.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "LSM: memory first, disk later." },
          changes: ["WAL → MemStore → HFile", "compaction amortises reads"],
          callout: {
            kind: "insight",
            text: "HBase trades read amplification for write throughput. If you read far more than you write, this is the wrong store.",
          },
        },
        {
          title: "Design the key, or the cluster melts",
          body:
            "Sequential keys (timestamps) send all writes to one region — <b>hotspotting</b>. Salting (<code>hash(key) % N</code> prefix), reversing, or hashing spreads load. The classic pattern is <code>salt + user_id</code> for writes and a separate index table for lookups.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Spread the write load across regions." },
          changes: ["+ salt prefix", "− hotspot", "+ index tables"],
          code: {
            lang: "java",
            label: "salting",
            source:
              "byte[] salt = Bytes.toBytes((Math.abs(key.hashCode()) % 16));\nbyte[] row  = Bytes.add(salt, key);   // 16 write buckets\n\n// scan all buckets for a full-table read\nfor (int i = 0; i < 16; i++) scan.withStartRow(Bytes.toBytes(i));",
          },
        },
        {
          title: "Consistency and versions",
          body:
            "HBase gives <b>row-level atomicity</b> and per-cell versions with timestamps. Keep TTLs short and max versions low (1–3) or reads and compactions degrade. Counters and check-and-put make it usable for simple OLTP-style workloads.",
          diagram: { kind: "consensus", active: ["leader", "f1"], caption: "Row-level atomic check-and-put." },
          changes: ["row atomic", "TTL + versions"],
        },
      ],
      takeaway:
        "HBase is a sorted, versioned, wide-column store. Model around the row key, salt to avoid hotspots, and let compaction do the cleanup.",
    },
  ],
};