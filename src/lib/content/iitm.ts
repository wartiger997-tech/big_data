import type { Subject } from "./types";
import { subjectSteps } from "./iitm-steps";

/**
 * IIT Madras BS in Data Science & Applications — subject map.
 * Curriculum evolves; always confirm against the official programme page.
 * "MAD" = Modern Application Development, the signature 9-credit course.
 */
export const subjects: Subject[] = [
  {
    slug: "mad",
    short: "MAD",
    name: "Modern Application Development",
    credits: "9 credits · 3 courses",
    accent: "orange",
    summary:
      "The signature IITM BS course. You build real applications end to end: Python and OOP, relational databases and SQL, Flask/FastAPI web services, Git, testing, and deployment. MAD is where “I know Python” becomes “I can ship a product”.",
    outcomes: [
      "Design and implement REST APIs with Flask or FastAPI",
      "Model data in Postgres and write non-trivial SQL",
      "Use Git, virtual environments, tests and CI",
      "Containerise and deploy an application",
    ],
    topics: [
      {
        title: "Python beyond syntax",
        body: "Modules, virtual environments, exceptions, comprehensions, decorators, generators and typing. The emphasis is on readable, testable code rather than clever one-liners.",
      },
      {
        title: "Relational modelling",
        body: "Keys, normalisation, joins, indexes, transactions and isolation. You learn to read a query plan and to model a domain before writing an ORM.",
      },
      {
        title: "Web application layer",
        body: "HTTP, routing, templating, sessions, forms, JSON APIs and authentication. Flask for the fundamentals; FastAPI when async and typed schemas matter.",
      },
      {
        title: "Engineering practice",
        body: "Git branching, code review, pytest, linting, environment variables, Docker, and a deployment target. The final project is a working app with a README.",
      },
    ],
    code: {
      lang: "python",
      label: "a small FastAPI + Postgres service",
      source:
        "from fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\nimport psycopg2\n\napp = FastAPI()\n\nclass Event(BaseModel):\n    user_id: int\n    kind: str\n\n@app.post('/events')\ndef create(e: Event):\n    with psycopg2.connect(DATABASE_URL) as conn, conn.cursor() as cur:\n        cur.execute(\n            'INSERT INTO events(user_id, kind) VALUES (%s, %s) RETURNING id',\n            (e.user_id, e.kind))\n        return {'id': cur.fetchone()[0]}",
    },
    diagram: { kind: "request", active: ["client", "lb", "web1", "db"], caption: "Client → API → Postgres" },
  },
  {
    slug: "python",
    short: "PY",
    name: "Programming in Python",
    credits: "4 credits",
    accent: "blue",
    summary:
      "The entry point to the degree: data types, control flow, functions, files, and the standard library. Enough Python to do data work without fighting the language.",
    outcomes: [
      "Write idiomatic Python with functions and modules",
      "Read and transform CSV/JSON files",
      "Use list comprehensions, dicts and sets fluently",
      "Debug with tracebacks and small test cases",
    ],
    topics: [
      { title: "Core language", body: "Values, references, mutability, scope, and the difference between == and is." },
      { title: "Collections", body: "Lists, tuples, dicts, sets, and when each one is the right structure." },
      { title: "Files and data", body: "csv, json, pathlib, and encoding pitfalls." },
      { title: "Functions", body: "Default arguments, *args/**kwargs, closures and recursion." },
    ],
    code: {
      lang: "python",
      label: "read and aggregate a CSV",
      source:
        "import csv\nfrom collections import Counter\n\nwith open('events.csv', newline='', encoding='utf-8') as f:\n    rows = list(csv.DictReader(f))\n\nby_country = Counter(r['country'] for r in rows)\nprint(by_country.most_common(5))",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "Read → transform → aggregate" },
  },
  {
    slug: "databases",
    short: "DBMS",
    name: "Databases & Data Management",
    credits: "4 credits",
    accent: "green",
    summary:
      "Relational theory meets practical SQL: normal forms, keys, joins, indexes, transactions and query plans. The conceptual base for every warehouse and lakehouse later.",
    outcomes: [
      "Normalise a schema to 3NF",
      "Write joins, window functions and CTEs",
      "Explain an index and read EXPLAIN output",
      "Reason about ACID and isolation levels",
    ],
    topics: [
      { title: "Relational model", body: "Relations, keys, foreign keys, and integrity constraints." },
      { title: "SQL", body: "SELECT, joins, aggregation, subqueries, CTEs and window functions." },
      { title: "Design", body: "ER diagrams, normalisation, denormalisation for analytics." },
      { title: "Transactions", body: "ACID, isolation levels, locking and MVCC." },
    ],
    code: {
      lang: "sql",
      label: "window function",
      source:
        "WITH daily AS (\n  SELECT user_id, date_trunc('day', ts) AS day, count(*) AS n\n  FROM events GROUP BY 1, 2\n)\nSELECT *,\n       avg(n) OVER (PARTITION BY user_id ORDER BY day\n                    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg7\nFROM daily;",
    },
    diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Tables, indexes, rows" },
  },
  {
    slug: "math-ds",
    short: "MATH",
    name: "Mathematics for Data Science I & II",
    credits: "8 credits",
    accent: "violet",
    summary:
      "Linear algebra, calculus and optimisation — the language ML is written in. Vectors, matrices, gradients, eigenvalues and projections, with an emphasis on computation.",
    outcomes: [
      "Operate on vectors, matrices and decompositions",
      "Compute gradients and reason about convexity",
      "Understand least squares and projections",
      "Read a PCA/SVD derivation",
    ],
    topics: [
      { title: "Linear algebra", body: "Vector spaces, rank, inverse, determinant, eigenvalues, SVD." },
      { title: "Calculus", body: "Partial derivatives, chain rule, gradients, Hessians." },
      { title: "Optimisation", body: "Gradient descent, convexity, constrained optimisation." },
      { title: "Probability", body: "Random variables, expectation, common distributions, Bayes." },
    ],
    code: {
      lang: "python",
      label: "least squares with numpy",
      source:
        "import numpy as np\n\nX = np.load('X.npy')          # (n, d)\ny = np.load('y.npy')          # (n,)\n\nw, *_ = np.linalg.lstsq(X, y, rcond=None)\npred = X @ w\nprint('rmse', np.sqrt(((pred - y) ** 2).mean()))",
    },
    diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Vectors and projections" },
  },
  {
    slug: "statistics",
    short: "STAT",
    name: "Statistics for Data Science I & II",
    credits: "8 credits",
    accent: "rose",
    summary:
      "Inference, hypothesis testing, regression and experimental design. The antidote to confidently wrong dashboards.",
    outcomes: [
      "Choose the right test and state assumptions",
      "Interpret p-values and confidence intervals correctly",
      "Build and diagnose a regression model",
      "Design an A/B test with power in mind",
    ],
    topics: [
      { title: "Inference", body: "Sampling distributions, CLT, confidence intervals, hypothesis tests." },
      { title: "Regression", body: "OLS, assumptions, diagnostics, regularisation." },
      { title: "Experiments", body: "Randomisation, power, multiple comparisons." },
      { title: "Bayesian thinking", body: "Priors, posteriors, credible intervals." },
    ],
    code: {
      lang: "python",
      label: "A/B test with scipy",
      source:
        "from scipy import stats\n\na = [1,0,1,1,0,1] * 100\nb = [1,1,1,0,1,1] * 100\n\n# two-proportion z-test (manual)\nn1, n2 = len(a), len(b)\np1, p2 = sum(a)/n1, sum(b)/n2\np = (sum(a)+sum(b))/(n1+n2)\nse = (p*(1-p)*(1/n1+1/n2))**0.5\nz = (p2-p1)/se\nprint('z', z, 'p', 2*(1-stats.norm.cdf(abs(z))))",
    },
    diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "Distributions and samples" },
  },
  {
    slug: "computational-thinking",
    short: "CT",
    name: "Computational Thinking",
    credits: "4 credits",
    accent: "mint",
    summary:
      "Decomposition, abstraction, pattern recognition and algorithms. How to turn a fuzzy problem into something a machine can execute.",
    outcomes: [
      "Decompose a problem into functions",
      "Reason about time and space complexity",
      "Choose an appropriate data structure",
      "Write clear pseudocode before code",
    ],
    topics: [
      { title: "Decomposition", body: "Break a problem into independent, testable pieces." },
      { title: "Algorithms", body: "Searching, sorting, recursion, greedy and dynamic programming basics." },
      { title: "Complexity", body: "Big-O, amortised cost, and the practical size limits." },
      { title: "Abstraction", body: "Interfaces, invariants and hiding implementation detail." },
    ],
    code: {
      lang: "python",
      label: "binary search",
      source:
        "def search(xs, target):\n    lo, hi = 0, len(xs) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if xs[mid] == target:\n            return mid\n        if xs[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1",
    },
    diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Decompose → solve → compose" },
  },
  {
    slug: "machine-learning",
    short: "ML",
    name: "Machine Learning",
    credits: "8 credits",
    accent: "green",
    summary:
      "Supervised and unsupervised learning: regression, trees, ensembles, clustering, and the evaluation discipline that separates a demo from a model.",
    outcomes: [
      "Frame a business problem as a learning problem",
      "Build a leakage-free validation pipeline",
      "Tune and compare models honestly",
      "Explain a model's failure modes",
    ],
    topics: [
      { title: "Supervised", body: "Linear/logistic regression, SVMs, trees, random forests, boosting." },
      { title: "Unsupervised", body: "K-means, hierarchical clustering, PCA, anomaly detection." },
      { title: "Validation", body: "Cross-validation, leakage, class imbalance, calibration." },
      { title: "Features", body: "Encoding, scaling, target encoding, feature selection." },
    ],
    code: {
      lang: "python",
      label: "leakage-free pipeline",
      source:
        "from sklearn.pipeline import Pipeline\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nfrom sklearn.model_selection import cross_val_score\n\npre = ColumnTransformer([\n    ('num', StandardScaler(), num_cols),\n    ('cat', OneHotEncoder(handle_unknown='ignore'), cat_cols)])\n\nmodel = Pipeline([('pre', pre), ('clf', HistGradientBoostingClassifier())])\nscores = cross_val_score(model, X, y, cv=5, scoring='roc_auc')",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Data → features → model → metrics" },
  },
  {
    slug: "deep-learning",
    short: "DL",
    name: "Deep Learning",
    credits: "8 credits",
    accent: "violet",
    summary:
      "Neural networks, backpropagation, CNNs, sequence models and transformers — with PyTorch as the working tool.",
    outcomes: [
      "Implement and train a network in PyTorch",
      "Diagnose vanishing gradients and overfitting",
      "Use transfer learning",
      "Understand attention at a working level",
    ],
    topics: [
      { title: "Foundations", body: "Perceptrons, MLPs, activation functions, backprop, optimisers." },
      { title: "Vision", body: "Convolutions, pooling, batch norm, residual connections." },
      { title: "Sequences", body: "RNNs, LSTMs, attention, transformers." },
      { title: "Practice", body: "Data loaders, augmentation, mixed precision, experiment tracking." },
    ],
    code: {
      lang: "python",
      label: "training loop",
      source:
        "import torch, torch.nn as nn\n\nmodel = nn.Sequential(nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\nlossf = nn.CrossEntropyLoss()\n\nfor x, y in loader:\n    opt.zero_grad()\n    loss = lossf(model(x), y)\n    loss.backward()\n    opt.step()",
    },
    diagram: { kind: "graph", active: ["a", "b", "c", "d", "e", "f"], caption: "Network graph" },
  },
  {
    slug: "big-data-analytics",
    short: "BDA",
    name: "Big Data Analytics",
    credits: "8 credits",
    accent: "blue",
    summary:
      "The course this site expands: distributed storage and compute, Hadoop, Spark, streaming and data-lake design, with an emphasis on doing rather than memorising.",
    outcomes: [
      "Stand up a local Hadoop/Spark cluster",
      "Write and tune Spark jobs",
      "Build a Kafka + Flink streaming path",
      "Design a lakehouse table layout",
    ],
    topics: [
      { title: "Distributed storage", body: "HDFS, object storage, replication, partitioning, small files." },
      { title: "Batch compute", body: "MapReduce, Spark RDDs/DataFrames, Catalyst, shuffle tuning." },
      { title: "Streaming", body: "Kafka log semantics, Flink state and watermarks, exactly-once." },
      { title: "Lakehouse", body: "Iceberg/Delta, medallion layers, Trino, data quality." },
    ],
    code: {
      lang: "bash",
      label: "local spark + kafka lab",
      source:
        "docker compose up -d kafka spark trino\n\n# submit a job\n/opt/spark/bin/spark-submit \\\n  --master local[4] \\\n  --conf spark.sql.shuffle.partitions=8 \\\n  jobs/wordcount.py s3a://lake/events s3a://lake/words",
    },
    diagram: { kind: "warehouse", active: ["raw", "bronze", "silver", "gold"], caption: "Medallion architecture" },
  },
  {
    slug: "cloud-computing",
    short: "CC",
    name: "Cloud Computing",
    credits: "4 credits",
    accent: "orange",
    summary:
      "Compute, storage and networking as APIs: VMs, object storage, managed queues, autoscaling and the cost model. The deployment target for every big-data design.",
    outcomes: [
      "Choose between IaaS, managed and serverless",
      "Design for elasticity and failure",
      "Estimate and control cost",
      "Secure an account with IAM and least privilege",
    ],
    topics: [
      { title: "Core services", body: "EC2, S3, RDS, SQS/SNS, Lambda, ECS/EKS." },
      { title: "Elasticity", body: "Auto-scaling groups, load balancers, health checks." },
      { title: "Reliability", body: "Multi-AZ, backups, RTO/RPO, chaos testing." },
      { title: "Cost & security", body: "Tagging, budgets, IAM roles, encryption, VPC design." },
    ],
    code: {
      lang: "bash",
      label: "aws cli basics",
      source:
        "aws s3 mb s3://my-bigdata-lake\naws s3 cp events.parquet s3://my-bigdata-lake/raw/\naws ec2 describe-instances --query 'Reservations[].Instances[].InstanceId'\naws logs tail /aws/lambda/ingest --follow",
    },
    diagram: { kind: "edge", active: ["device", "gateway", "edge", "cloud"], caption: "Edge → cloud" },
  },
  {
    slug: "software-engineering",
    short: "SE",
    name: "Software Engineering",
    credits: "4 credits",
    accent: "mint",
    summary:
      "How teams build software that survives: requirements, design, testing, code review, CI/CD and maintenance. MAD builds the app; SE makes it operable.",
    outcomes: [
      "Write testable code with clear interfaces",
      "Run a CI pipeline with lint and tests",
      "Review code constructively",
      "Document decisions and trade-offs",
    ],
    topics: [
      { title: "Process", body: "Agile, estimation, definition of done." },
      { title: "Design", body: "Modularity, coupling, cohesion, design patterns where they help." },
      { title: "Quality", body: "Unit/integration tests, static analysis, coverage as a signal not a target." },
      { title: "Delivery", body: "Git flow, CI/CD, feature flags, observability." },
    ],
    code: {
      lang: "yaml",
      label: ".github/workflows/ci.yml",
      source:
        "name: ci\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: { python-version: '3.12' }\n      - run: pip install -r requirements.txt pytest ruff\n      - run: ruff check .\n      - run: pytest -q",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Commit → CI → deploy" },
  },
  {
    slug: "system-commands",
    short: "SC",
    name: "System Commands",
    credits: "2 credits",
    accent: "rose",
    summary:
      "The shell as a data tool: files, processes, permissions, pipes, text processing and job control. Small course, disproportionate daily value.",
    outcomes: [
      "Navigate and manipulate a Linux filesystem confidently",
      "Compose pipelines with grep/sed/awk/sort/uniq",
      "Manage processes, permissions and disks",
      "Write a robust bash script",
    ],
    topics: [
      { title: "Filesystem", body: "Paths, links, permissions, ownership, mounts." },
      { title: "Text processing", body: "grep, sed, awk, cut, sort, uniq, xargs." },
      { title: "Processes", body: "ps, top, kill, nohup, systemd, cron." },
      { title: "Scripting", body: "Variables, loops, conditionals, set -euo pipefail." },
    ],
    code: {
      lang: "bash",
      label: "top 10 IPs from an access log",
      source:
        "awk '{print $1}' access.log \\\n  | sort \\\n  | uniq -c \\\n  | sort -rn \\\n  | head -10\n\n# same idea, streaming\nzcat access.log.gz | awk '{print $1}' | sort | uniq -c | sort -rn | head",
    },
    diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Pipe-driven text processing" },
  },
];

export const iitmMeta = {
  programme: "BS in Data Science and Applications",
  institution: "IIT Madras",
  note:
    "An independent study companion. The official curriculum, credits and elective lists are maintained by IITM BS and may change — always verify on the programme site.",
  official: "https://study.iitm.ac.in/",
  mad: "https://study.iitm.ac.in/mad.html",
};

// Merge the step-through lessons into each subject.
for (const subject of subjects) {
  const steps = subjectSteps[subject.slug];
  if (steps?.length) {
    subject.steps = steps;
    subject.takeaway =
      subject.takeaway ??
      `You can now ${subject.outcomes[0].charAt(0).toLowerCase()}${subject.outcomes[0].slice(1)}.`;
  }
}
