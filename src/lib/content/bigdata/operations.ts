import type { Module } from "../types";

export const ops: Module = {
  slug: "operations",
  number: "06",
  title: "Orchestration & Operations",
  blurb:
    "Airflow DAGs, server provisioning from bare metal to Kubernetes, and the observability stack that tells you the pipeline is lying.",
  accent: "violet",
  lessons: [
    {
      slug: "airflow",
      title: "Airflow: DAGs as code",
      summary:
        "A scheduler for Python-defined DAGs. Tasks, dependencies, retries and backfills — plus the executor choice that decides your scaling ceiling.",
      minutes: 7,
      accent: "green",
      tags: ["Airflow", "DAG", "scheduler"],
      objectives: [
        "Write a correct, idempotent DAG",
        "Choose between Local, Celery and Kubernetes executors",
        "Use backfills and sensors safely",
      ],
      steps: [
        {
          title: "A DAG is a graph of tasks",
          body:
            "Airflow discovers Python files, builds a <span class=\"term\">DAG</span> of operators and edges, and schedules runs on a cron-like interval. The scheduler is the only component that decides what runs; workers execute. Idempotency is your responsibility.",
          diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Tasks + dependencies." },
          changes: ["scheduler → workers", "idempotent tasks"],
          code: {
            lang: "python",
            label: "a small DAG",
            source:
              "from airflow import DAG\nfrom airflow.operators.python import PythonOperator\nfrom datetime import datetime\n\nwith DAG('daily_events', start_date=datetime(2024,1,1),\n         schedule='@daily', catchup=False, max_active_runs=1) as dag:\n    extract = PythonOperator(task_id='extract', python_callable=extract)\n    load    = PythonOperator(task_id='load', python_callable=load)\n    extract >> load",
          },
        },
        {
          title: "Executors decide the scaling model",
          body:
            "<b>Local</b> runs tasks in the scheduler process (small only). <b>Celery</b> distributes to a worker pool (simple, fixed capacity). <b>KubernetesExecutor</b> launches one pod per task (elastic, slower startup). Most mature platforms use K8s or Celery.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3"], caption: "Executor = where tasks run." },
          changes: ["Local → tiny", "Celery → fixed", "K8s → elastic"],
          callout: {
            kind: "warn",
            text: "A task that takes 8 hours holds a worker slot. Split it or use deferrable operators.",
          },
        },
        {
          title: "Retries, sensors and backfills",
          body:
            "Set <code>retries</code> with exponential backoff. A <b>sensor</b> waits for an external condition (a file, a partition) and can burn a slot for hours — use mode='reschedule'. A <b>backfill</b> replays a date range; make every task safe to re-run.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "Wait for the upstream partition." },
          changes: ["retries + backoff", "reschedule mode", "catchup=False"],
          code: {
            lang: "python",
            label: "retry + sensor",
            source:
              "from airflow.sensors.external_task import ExternalTaskSensor\n\nwait = ExternalTaskSensor(\n    task_id='wait_upstream',\n    external_dag_id='ingest',\n    external_task_id='load',\n    mode='reschedule',\n    timeout=60*60*6)\n\nextract.retries = 3\nextract.retry_delay = timedelta(minutes=5)",
          },
        },
        {
          title: "Observability of the orchestrator",
          body:
            "Track DAG duration, task SLA misses, queue depth and worker slots. Alert on <b>trend</b>, not single failures. A DAG that takes 40 minutes instead of 12 is a capacity problem you will meet again tomorrow.",
          diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Metrics from scheduler + workers." },
          changes: ["duration trend", "SLA misses", "slot saturation"],
        },
      ],
      takeaway:
        "Airflow is a scheduler, not a data engine. Keep tasks idempotent, choose the executor for your scaling shape, and alert on trends.",
    },
    {
      slug: "provisioning",
      title: "Server provisioning from scratch",
      summary:
        "Bare metal → OS → users → SSH → packages → services → containers → orchestration. The same ladder every platform climbs, whether on a VM or in the cloud.",
      minutes: 10,
      accent: "orange",
      tags: ["Linux", "SSH", "Docker", "systemd"],
      objectives: [
        "Harden and configure a fresh Linux server",
        "Write a repeatable provisioning script",
        "Package an app as a container and run it under systemd or Docker",
      ],
      steps: [
        {
          title: "1. Get a machine and a key",
          body:
            "Create a VM (Ubuntu 24.04 LTS is a safe default), attach a public IP, and add your SSH key. <b>Do not</b> enable password login. Create a non-root user with sudo, then disable root SSH.",
          diagram: { kind: "request", active: ["client"], caption: "Your laptop → VM." },
          changes: ["Ubuntu 24.04", "ed25519 key", "no root login"],
          code: {
            lang: "bash",
            label: "first login + user",
            source:
              "ssh -i ~/.ssh/bigdata ubuntu@203.0.113.10\n\nsudo adduser --disabled-password --gecos '' admin\nsudo usermod -aG sudo admin\nsudo mkdir -p /home/admin/.ssh\nsudo cp ~/.ssh/authorized_keys /home/admin/.ssh/\nsudo chown -R admin:admin /home/admin/.ssh\nsudo chmod 700 /home/admin/.ssh && sudo chmod 600 /home/admin/.ssh/authorized_keys",
          },
        },
        {
          title: "2. Harden SSH and the firewall",
          body:
            "Disable root and password auth, keep only key-based logins, and expose only port 22 (or better, a VPN/bastion). Enable the firewall <i>before</i> you restart SSH, and keep the current session open until you have verified the new one.",
          diagram: { kind: "request", active: ["client", "lb"], caption: "Only 22 open, key-only." },
          changes: ["PasswordAuthentication no", "ufw allow 22", "fail2ban"],
          code: {
            lang: "bash",
            label: "sshd + ufw",
            source:
              "sudo sed -i 's/^#\\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config\nsudo sed -i 's/^#\\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config\nsudo ufw allow OpenSSH && sudo ufw --force enable\nsudo systemctl restart ssh   # keep this session open!",
          },
        },
        {
          title: "3. Base packages and time",
          body:
            "Install updates, a firewall, log rotation, and — critically — <b>NTP/chrony</b>. Distributed systems with clock skew produce impossible event ordering. Then add the runtime: Java 17 for Hadoop/Spark, Python 3.12, Docker.",
          diagram: { kind: "cluster", active: ["dn1", "dn2"], caption: "Clock sync is a correctness requirement." },
          changes: ["chrony", "java 17", "docker"],
          code: {
            lang: "bash",
            label: "base packages",
            source:
              "sudo apt update && sudo apt -y upgrade\nsudo apt -y install chrony curl git ufw fail2ban jq\nsudo timedatectl set-ntp true\n\n# Java 17 (Spark 3.5+, Hadoop 3.3+)\nsudo apt -y install openjdk-17-jdk\njava -version",
          },
        },
        {
          title: "4. Repeatable provisioning with a script",
          body:
            "Anything you type twice belongs in a script. Use <code>set -euo pipefail</code>, make it idempotent, and keep it in Git. Ansible is the next step when you have more than two machines; a shell script is the right first step.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Idempotent, version-controlled." },
          changes: ["set -euo pipefail", "idempotent", "in Git"],
          code: {
            lang: "bash",
            label: "provision.sh",
            source:
              "#!/usr/bin/env bash\nset -euo pipefail\n\nAPT=\"sudo apt-get -y\"\n$APT update\n$APT install -y chrony openjdk-17-jdk docker.io git\n\nsudo systemctl enable --now docker\nsudo usermod -aG docker \"$USER\"\n\necho 'provisioned:' && java -version && docker --version",
          },
        },
        {
          title: "5. Run the app as a service",
          body:
            "A <span class=\"term\">systemd unit</span> gives you restart-on-failure, logs via journald, and boot ordering. For a data service, set <code>Restart=always</code>, a dedicated user, and resource limits. Containers add isolation and reproducible dependencies.",
          diagram: { kind: "table", active: ["rs1", "rs2"], caption: "systemd or Docker, not nohup." },
          changes: ["Restart=always", "journalctl", "dedicated user"],
          code: {
            lang: "ini",
            label: "/etc/systemd/system/spark-worker.service",
            source:
              "[Unit]\nDescription=Spark Worker\nAfter=network-online.target\n\n[Service]\nType=simple\nUser=spark\nExecStart=/opt/spark/bin/spark-class org.apache.spark.deploy.worker spark://master:7077\nRestart=always\nRestartSec=5\nMemoryMax=16G\n\n[Install]\nWantedBy=multi-user.target",
          },
        },
        {
          title: "6. Containers and orchestration",
          body:
            "A Dockerfile turns the app into an immutable artifact. Docker Compose runs a local stack; Kubernetes runs it across machines with scheduling, health checks and rolling updates. The concepts transfer: <b>image, container, restart policy, service discovery</b>.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3"], caption: "Same image, many nodes." },
          changes: ["image = artifact", "k8s = scheduler"],
          code: {
            lang: "dockerfile",
            label: "Dockerfile",
            source:
              "FROM eclipse-temurin:17-jre\nWORKDIR /app\nCOPY target/app.jar app.jar\nEXPOSE 8080\nUSER 1000:1000\nENTRYPOINT [\"java\",\"-Xmx4g\",\"-jar\",\"/app/app.jar\"]",
          },
        },
      ],
      takeaway:
        "Provision in layers, script everything, pin versions, and run services under a supervisor. Repeatability is the whole game.",
    },
    {
      slug: "kubernetes",
      title: "Kubernetes for data workloads",
      summary:
        "Pods, Deployments, StatefulSets, Services and the scheduler. Enough Kubernetes to run Spark, Kafka and Flink without fighting it.",
      minutes: 8,
      accent: "blue",
      tags: ["Kubernetes", "StatefulSet", "operator"],
      objectives: [
        "Choose Deployment vs StatefulSet vs Job",
        "Configure requests, limits and storage",
        "Understand operators and the scheduler",
      ],
      steps: [
        {
          title: "The control plane reconciles",
          body:
            "You declare desired state; the <span class=\"term\">controller manager</span> continuously reconciles actual state toward it. The scheduler assigns pods to nodes by requests, affinity and taints. If a pod dies, a controller recreates it — this is why you declare, not command.",
          diagram: { kind: "cluster", active: ["nn", "dn1", "dn2"], caption: "Desired state → controllers → pods." },
          changes: ["declarative", "self-healing"],
        },
        {
          title: "Pick the workload kind",
          body:
            "<b>Deployment</b> for stateless services. <b>StatefulSet</b> for Kafka/Jupyter/Zookeeper with stable identity and storage. <b>Job</b>/<b>CronJob</b> for batch and scheduled ETL. Spark on K8s uses a driver pod plus executor pods, often via the <b>spark-operator</b>.",
          diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Stateful identity matters." },
          changes: ["Deployment → stateless", "StatefulSet → stateful", "Job → batch"],
          code: {
            lang: "yaml",
            label: "spark-pi.yaml",
            source:
              "apiVersion: sparkoperator.k8s.io/v1beta2\nkind: SparkApplication\nmetadata:\n  name: pi\nspec:\n  type: Scala\n  mode: cluster\n  image: spark:3.5.1\n  mainClass: org.apache.spark.examples.SparkPi\n  mainApplicationFile: local:///opt/spark/examples/jars/spark-examples.jar\n  sparkVersion: '3.5'\n  driver:\n    cores: 1\n    memory: 2g\n  executor:\n    instances: 3\n    cores: 2\n    memory: 4g",
          },
        },
        {
          title: "Requests and limits are the contract",
          body:
            "Requests drive scheduling; limits enforce cgroups. Set requests from real usage (not guesses) or the scheduler will overcommit and pods will be OOM-killed. For JVM workloads, set <code>JVM heap &lt; memory limit</code> and leave headroom for off-heap.",
          diagram: { kind: "cluster", active: ["dn1", "dn2", "dn3", "dn4"], caption: "Requests → scheduling; limits → enforcement." },
          changes: ["requests = reality", "limits = guardrail"],
          callout: {
            kind: "warn",
            text: "CPU limits cause throttling; memory limits cause kills. Be generous with memory, careful with CPU limits.",
          },
        },
        {
          title: "Storage and networking",
          body:
            "Use a <b>StorageClass</b> with a CSI driver for persistent volumes; object storage (S3) is often simpler for data. A <b>Service</b> gives stable DNS; an <b>Ingress</b> exposes HTTP. Kafka needs headless services for broker identity.",
          diagram: { kind: "request", active: ["client", "lb", "web1", "web2"], caption: "Service → pods; Ingress → internet." },
          changes: ["PVC + StorageClass", "headless svc for Kafka"],
          code: {
            lang: "yaml",
            label: "headless service",
            source:
              "apiVersion: v1\nkind: Service\nmetadata:\n  name: kafka\nspec:\n  clusterIP: None\n  selector:\n    app: kafka\n  ports:\n    - port: 9092\n      targetPort: 9092",
          },
        },
      ],
      takeaway:
        "Kubernetes is a reconciliation loop over declarative objects. Match the workload kind to the statefulness, set requests from reality, and use operators for complex systems.",
    },
    {
      slug: "observability",
      title: "Observability for data pipelines",
      summary:
        "Metrics, logs and traces — plus data-specific checks: freshness, volume, schema and distribution. A pipeline that is “green” but stale is still broken.",
      minutes: 7,
      accent: "mint",
      tags: ["Prometheus", "Grafana", "data quality"],
      objectives: [
        "Define the four golden signals for a pipeline",
        "Instrument a job with metrics and traces",
        "Add data-quality assertions",
      ],
      steps: [
        {
          title: "Four signals, adapted",
          body:
            "<b>Latency</b> (DAG duration), <b>traffic</b> (rows/s), <b>errors</b> (failed tasks), <b>saturation</b> (queue depth, slots). For data, add <b>freshness</b> — the age of the newest partition — because that is what users actually feel.",
          diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Signals from every hop." },
          changes: ["latency", "traffic", "errors", "saturation", "+ freshness"],
        },
        {
          title: "Metrics with Prometheus",
          body:
            "Expose a <code>/metrics</code> endpoint; Prometheus scrapes it; Grafana charts it. Use labels sparingly (cardinality kills Prometheus). Record histograms for durations, counters for rows, gauges for queue depth.",
          diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Instrument the stage, not the DAG." },
          changes: ["counter / gauge / histogram", "low cardinality"],
          code: {
            lang: "python",
            label: "prometheus_client",
            source:
              "from prometheus_client import Counter, Histogram, start_http_server\n\nROWS = Counter('pipeline_rows_total', 'rows processed', ['table'])\nDUR  = Histogram('pipeline_stage_seconds', 'stage duration', ['stage'])\n\nstart_http_server(9100)\nwith DUR.labels(stage='load').time():\n    n = load()\n    ROWS.labels(table='events').inc(n)",
          },
        },
        {
          title: "Data-quality assertions",
          body:
            "Assert <b>not null</b>, <b>unique</b>, <b>accepted values</b>, <b>row count within ±20%</b> and <b>freshness &lt; 2 h</b>. Fail the DAG on violation — or quarantine to a dead-letter table. Silent bad data is more expensive than a loud failure.",
          diagram: { kind: "warehouse", active: ["silver", "gold"], caption: "Gate the gold layer." },
          changes: ["not null / unique", "volume anomaly", "quarantine"],
          code: {
            lang: "python",
            label: "assertions",
            source:
              "assert df.filter(F.col('user_id').isNull()).count() == 0\nassert df.count() > 0.8 * yesterday_count\nassert df.filter(~F.col('country').isin(ALLOWED)).count() == 0\n\nbad = df.filter(F.col('ts').isNull())\nbad.write.mode('append').parquet('s3://lake/quarantine/events')",
          },
        },
        {
          title: "Trace a record",
          body:
            "Propagate a <code>trace_id</code> from Kafka header through Flink into the warehouse. Then a single slow dashboard can be traced back to the exact micro-batch. Sampling at 1% is usually enough for pipelines.",
          diagram: { kind: "stream", active: ["producer", "topic", "c1"], caption: "trace_id in the record header." },
          changes: ["+ trace_id", "1% sampling"],
          callout: {
            kind: "insight",
            text: "If you cannot answer “how old is the newest row?” in one query, you do not have observability.",
          },
        },
      ],
      takeaway:
        "Instrument latency, volume, errors, saturation and freshness. Add assertions that fail loudly. Trace a record end to end.",
    },
  ],
};