import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, GitFork, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Reference",
  description:
    "Coding elements, glossary and the upstream repositories this course draws from — a lookup layer for big-data engineering.",
};

const GLOSSARY: [string, string][] = [
  ["block", "The fixed-size unit HDFS stores and replicates (128 MB by default)."],
  ["shuffle", "The partition → sort → merge exchange between map and reduce stages."],
  ["lineage", "The recipe Spark keeps to recompute a lost partition."],
  ["watermark", "A bound on event-time lateness; closes windows and bounds state."],
  ["checkpoint", "A durable snapshot of offsets + state used to recover a streaming job."],
  ["ISR", "In-sync replicas: the Kafka replicas caught up with the leader."],
  ["offset", "A consumer's position in a partition log."],
  ["tombstone", "A delete marker in an LSM store that must outlive stale replicas."],
  ["partition key", "The column hashed to place a Cassandra row on the ring."],
  ["manifest", "An Iceberg list of data files with per-file column statistics."],
  ["snapshot", "An immutable Iceberg table version referenced by metadata.json."],
  ["container", "A namespaced, cgroup-limited process running from an image layer."],
  ["sidecar", "A helper container sharing a pod's network and volumes."],
  ["backpressure", "A queue-full signal that pauses upstream producers instead of dropping data."],
  ["idempotence", "A property that makes a repeated write equal to one write."],
];

const COMMANDS: { group: string; items: [string, string][] }[] = [
  {
    group: "HDFS / Hadoop",
    items: [
      ["hdfs dfs -put file.csv /data/", "upload to HDFS"],
      ["hdfs dfs -ls -R /data", "recursive listing"],
      ["hdfs fsck / -blocks", "block health"],
      ["yarn application -list", "running jobs"],
    ],
  },
  {
    group: "Spark",
    items: [
      ["spark-submit --master yarn job.py", "submit a job"],
      ["df.explain(True)", "physical plan"],
      ["df.repartition(400, 'k')", "resize shuffle"],
      ["spark.conf.set('spark.sql.adaptive.enabled','true')", "AQE"],
    ],
  },
  {
    group: "Kafka",
    items: [
      ["kafka-topics.sh --create --topic t --partitions 3", "create topic"],
      ["kafka-console-consumer.sh --from-beginning", "tail a topic"],
      ["kafka-consumer-groups.sh --describe --group g", "check lag"],
      ["kafka-dump-log.sh --files segment.log", "inspect a segment"],
    ],
  },
  {
    group: "Linux / provisioning",
    items: [
      ["ssh -i key user@host", "log in"],
      ["ufw allow OpenSSH && ufw enable", "firewall"],
      ["systemctl status docker", "service state"],
      ["journalctl -u app -f", "follow logs"],
    ],
  },
  {
    group: "Kubernetes",
    items: [
      ["kubectl get pods -o wide", "pod placement"],
      ["kubectl logs -f deploy/api", "logs"],
      ["kubectl top pods", "resource usage"],
      ["kubectl apply -f manifest.yaml", "declare state"],
    ],
  },
];

const REPOS: { name: string; url: string; note: string }[] = [
  { name: "apache/hadoop", url: "https://github.com/apache/hadoop", note: "HDFS, YARN and MapReduce source — the reference implementation." },
  { name: "apache/spark", url: "https://github.com/apache/spark", note: "RDD/DAG engine, Catalyst and Structured Streaming." },
  { name: "apache/kafka", url: "https://github.com/apache/kafka", note: "The log, the protocol and the consumer group machinery." },
  { name: "apache/flink", url: "https://github.com/apache/flink", note: "State, watermarks and the checkpoint coordinator." },
  { name: "apache/iceberg", url: "https://github.com/apache/iceberg", note: "Table format, snapshots and manifest evaluation." },
  { name: "DataTalksClub/data-engineering-zoomcamp", url: "https://github.com/DataTalksClub/data-engineering-zoomcamp", note: "A free, project-based data engineering curriculum — excellent exercises." },
  { name: "kubernetes/examples", url: "https://github.com/kubernetes/examples", note: "Runnable manifests for every workload kind." },
  { name: "docker/awesome-compose", url: "https://github.com/docker/awesome-compose", note: "Compose stacks for Kafka, Spark, Trino, Airflow and more." },
];

export default function ReferencePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">lookup layer</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Coding reference</h1>
      <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-muted">
        The commands, vocabulary and upstream repositories behind the course. Nothing here is
        framework-specific magic — it is the small set of tools you will type every day.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge variant="green">
          <Terminal className="size-3" /> commands
        </Badge>
        <Badge variant="blue">
          <BookOpen className="size-3" /> glossary
        </Badge>
        <Badge variant="orange">
          <GitFork className="size-3" /> upstream repos
        </Badge>
        <Link href="/lab/objects" className="text-[11px] font-semibold text-rust hover:underline">
          3d object field guide →
        </Link>
        <Link href="/practice" className="text-[11px] font-semibold text-rust hover:underline">
          want exercises instead? → practice
        </Link>
      </div>

      <h2 className="mt-8 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">commands</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {COMMANDS.map((g) => (
          <Card key={g.group} className="overflow-hidden p-0">
            <div className="border-b border-line bg-card-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em]">
              {g.group}
            </div>
            <div className="divide-y divide-line">
              {g.items.map(([cmd, note]) => (
                <div key={cmd} className="px-3 py-2">
                  <code className="block overflow-x-auto whitespace-nowrap text-[11px] text-ink">{cmd}</code>
                  <span className="text-[9.5px] text-muted">{note}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mt-8 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">glossary</h2>
      <div className="mt-3 grid gap-x-6 gap-y-0 sm:grid-cols-2">
        {GLOSSARY.map(([term, def]) => (
          <div key={term} className="flex gap-3 border-b border-line py-2.5">
            <span className="w-24 shrink-0 text-[11px] font-bold text-rust">{term}</span>
            <span className="text-[11px] leading-relaxed text-muted">{def}</span>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
        upstream repositories
      </h2>
      <p className="mt-2 max-w-2xl text-[11.5px] leading-relaxed text-muted">
        This project is an independent study companion. The implementations and exercises below are the
        primary sources — read them alongside the diagrams rather than instead of them.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {REPOS.map((r) => (
          <a
            key={r.name}
            href={r.url}
            target="_blank"
            rel="noreferrer"
            className="group rounded-lg border-[1.5px] border-ink bg-card p-3 shadow-[var(--pop-sm)] transition-transform hover:-translate-y-[1px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[12px] font-bold group-hover:text-rust">
                <GitFork className="size-3.5" /> {r.name}
              </span>
              <ExternalLink className="size-3 text-muted" />
            </div>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{r.note}</p>
          </a>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border-[1.5px] border-ink bg-green/30 p-4">
        <p className="text-[12px] text-ink-2">
          Ready to apply this? The practice track has graded exercises for IITM subjects, frameworks and internals.
        </p>
        <Link href="/practice" className="inline-flex items-center gap-1 text-[12px] font-semibold text-rust hover:underline">
          open practice <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}