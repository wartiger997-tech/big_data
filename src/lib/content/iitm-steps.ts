import type { LessonStep } from "./types";

/**
 * Step-through lessons for each IITM BS subject.
 * Merged into `subjects` in iitm.ts; rendered with the same LessonPlayer
 * used by the big-data course.
 */
export const subjectSteps: Record<string, LessonStep[]> = {
  mad: [
    {
      title: "A request is a contract",
      body:
        "The browser sends an HTTP request: method, path, headers, body. The server returns a status code and a representation. MAD starts here because every feature — login, search, checkout — is a variation on this exchange. <span class=\"term\">Status codes are the contract</span>: 200 means the body is the answer, 422 means the body was syntactically fine but semantically wrong.",
      diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Client → server → representation." },
      changes: ["method + path", "headers", "status + body"],
      code: {
        lang: "http",
        label: "the wire format",
        source:
          "POST /events HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\n\n{\"user_id\": 42, \"kind\": \"click\"}\n\n--- response ---\nHTTP/1.1 201 Created\nLocation: /events/42",
      },
    },
    {
      title: "Routing and validation are the boundary",
      body:
        "A route binds a path and method to a function. Validation happens <i>before</i> the handler touches the database: types, ranges, required fields. FastAPI does this with Pydantic models and <code>Query</code> constraints; Flask does it with explicit checks or a schema library. The rule is the same — <span class=\"term\">never let unvalidated input reach SQL</span>.",
      diagram: { kind: "request", active: ["client", "lb"], caption: "Validate at the edge." },
      changes: ["route → handler", "validate → 422", "then query"],
      callout: {
        kind: "warn",
        text: "String interpolation into SQL is the single most common MAD security bug. Use parameterised queries everywhere.",
      },
    },
    {
      title: "Model the data before the endpoint",
      body:
        "A table is a set of constraints, not a spreadsheet. Choose a primary key, add foreign keys, and normalise repeating groups. Then write the query the endpoint needs and check it with <code>EXPLAIN</code>. If the query cannot use an index, the endpoint will be slow in production even if it is instant with three rows.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Keys and indexes decide latency." },
      changes: ["PK + FK", "normalise", "index the filter"],
      code: {
        lang: "sql",
        label: "schema + plan",
        source:
          "CREATE TABLE events (\n  id bigserial PRIMARY KEY,\n  user_id bigint NOT NULL,\n  kind text NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX ON events (user_id, created_at DESC);\n\nEXPLAIN SELECT * FROM events\nWHERE user_id = 42 ORDER BY created_at DESC LIMIT 20;",
      },
    },
    {
      title: "Ship it: tests, container, deploy",
      body:
        "A MAD project is finished when someone else can run it from a clean checkout. That means a virtual environment or lockfile, a <code>README</code>, at least one pytest, a Dockerfile and a deployment target. The container is the artifact; the server is replaceable. This is the habit that separates a demo from a product.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Commit → test → image → deploy." },
      changes: ["pytest", "Dockerfile", "managed Postgres"],
      code: {
        lang: "dockerfile",
        label: "ship the API",
        source:
          "FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY app ./app\nUSER 1000:1000\nCMD [\"uvicorn\", \"app.main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]",
      },
    },
  ],
  python: [
    {
      title: "Names, references and mutability",
      body:
        "A variable is a label on an object, not a box. Assignment copies the reference; mutation changes the shared object. This one fact explains the classic bugs: a default argument list shared across calls, or a dict modified inside a function and visible outside it.",
      diagram: { kind: "graph", active: ["a", "b", "c"], caption: "Labels point at objects." },
      changes: ["name → object", "assign = rebind", "mutate = change"],
      code: {
        lang: "python",
        label: "the shared default trap",
        source:
          "def add(item, bucket=[]):   # mutable default: shared!\n    bucket.append(item)\n    return bucket\n\nprint(add(1))   # [1]\nprint(add(2))   # [1, 2]  ← not [2]\n\n# fix\nbucket = bucket if bucket is not None else []",
      },
    },
    {
      title: "Choose the right collection",
      body:
        "Lists preserve order and allow duplicates; tuples are immutable records; dicts are keyed lookups; sets are membership and dedupe. The choice is a complexity decision: <code>x in list</code> is O(n), <code>x in set</code> is O(1). Most “slow Python” is the wrong container.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Structure = complexity." },
      changes: ["list: ordered", "dict: keyed", "set: unique"],
      callout: {
        kind: "insight",
        text: "If you are building a list to check membership, you probably want a set.",
      },
    },
    {
      title: "Stream files, do not load them",
      body:
        "Data work is bounded by memory, not by cleverness. Iterating a file object yields one line at a time; <code>list(f)</code> removes that guarantee. The same applies to CSV readers and JSON lines. Aggregation with a <code>defaultdict</code> keeps memory proportional to the number of keys, not the number of rows.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "One row at a time." },
      changes: ["iterate", "constant memory", "aggregate"],
      code: {
        lang: "python",
        label: "streaming word count",
        source:
          "from collections import Counter\n\ncounts = Counter()\nwith open('big.txt', encoding='utf-8') as f:\n    for line in f:                 # never list(f)\n        counts.update(line.split())\n\nprint(counts.most_common(10))",
      },
    },
    {
      title: "Functions, errors and tests",
      body:
        "A function should do one thing and return a value; side effects belong at the edge. Catch specific exceptions, not bare <code>except</code>. Write a test that would fail if the behaviour changed — that is the only definition of “tested” that survives a refactor.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Pure core, imperative shell." },
      changes: ["pure functions", "specific errors", "pytest"],
      code: {
        lang: "python",
        label: "test the behaviour",
        source:
          "def parse_amount(raw: str) -> float:\n    try:\n        return float(raw)\n    except (TypeError, ValueError):\n        return 0.0\n\ndef test_parse_amount():\n    assert parse_amount('12.5') == 12.5\n    assert parse_amount('oops') == 0.0",
      },
    },
  ],
  databases: [
    {
      title: "A table is a set of constraints",
      body:
        "The relational model is about <i>sets</i>, not rows. A primary key guarantees identity; a foreign key guarantees a reference exists; a unique constraint prevents duplicates. Insert bad data once and every downstream query inherits the lie — constraints are cheaper than cleanup.",
      diagram: { kind: "table", active: ["rs1"], caption: "Constraints are the schema." },
      changes: ["PK", "FK", "UNIQUE / CHECK"],
      code: {
        lang: "sql",
        label: "constraints",
        source:
          "CREATE TABLE customers (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email text NOT NULL UNIQUE,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\n\nCREATE TABLE orders (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  customer_id bigint NOT NULL REFERENCES customers(id),\n  total numeric(12,2) NOT NULL CHECK (total >= 0)\n);",
      },
    },
    {
      title: "Joins are set operations",
      body:
        "An inner join keeps matching pairs; a left join keeps every left row and fills nulls; a full join keeps both sides. The execution strategy — nested loop, hash, merge — is chosen from statistics. A join on an unindexed column is a scan per row, which is how a 1 ms query becomes 10 s.",
      diagram: { kind: "graph", active: ["a", "b", "d", "f"], caption: "Rows connect through keys." },
      changes: ["inner / left / full", "hash vs merge", "index the key"],
      callout: {
        kind: "tip",
        text: "Filter before you join, and join the smallest table first when the planner needs a hint.",
      },
    },
    {
      title: "Read the plan, not the guess",
      body:
        "<code>EXPLAIN ANALYZE</code> shows the real row counts, the join method and the time per node. A plan whose estimate is 10× off will pick the wrong strategy. Refresh statistics, index the predicates, and avoid functions on indexed columns unless you have an expression index.",
      diagram: { kind: "table", active: ["rs2", "rs3"], caption: "Seq scan vs index scan." },
      changes: ["ANALYZE", "estimates", "expression index"],
      code: {
        lang: "sql",
        label: "diagnose",
        source:
          "EXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM events\nWHERE lower(email) = 'ada@example.com';\n\n-- fix\nCREATE INDEX ON events (lower(email));",
      },
    },
    {
      title: "Transactions and isolation",
      body:
        "ACID is a set of guarantees, and isolation is the dial. <b>Read committed</b> is the Postgres default; <b>repeatable read</b> prevents non-repeatable reads; <b>serializable</b> prevents write skew but can abort. Choose the weakest level that is actually correct, and make retries explicit.",
      diagram: { kind: "consensus", active: ["leader", "f1", "f2"], caption: "Commit order defines visibility." },
      changes: ["read committed", "repeatable read", "serializable"],
      code: {
        lang: "sql",
        label: "explicit transaction",
        source:
          "BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT balance FROM accounts WHERE id = 1 FOR UPDATE;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nCOMMIT;",
      },
    },
  ],
  "math-ds": [
    {
      title: "A vector is a list with geometry",
      body:
        "Once you can add and scale vectors, you can talk about direction, length and projection. Data rows are vectors; similarity is a dot product; a model is a linear map plus a bias. The geometric reading is what makes high-dimensional formulas intuitive.",
      diagram: { kind: "graph", active: ["a", "b", "c"], caption: "Direction and magnitude." },
      changes: ["addition", "scaling", "dot product"],
      code: {
        lang: "python",
        label: "geometry in numpy",
        source:
          "import numpy as np\n\na = np.array([1.0, 2.0, 3.0])\nb = np.array([4.0, 5.0, 6.0])\n\nprint(a @ b)                          # dot product\nprint(np.linalg.norm(a))              # length\nprint((a @ b) / (np.linalg.norm(a) * np.linalg.norm(b)))  # cosine",
      },
    },
    {
      title: "Matrices are functions",
      body:
        "An m×n matrix maps n-dimensional inputs to m-dimensional outputs. Multiplication is function composition; the rank is the dimension of the image. This is why a neural network layer is just <code>y = Wx + b</code> — and why matrix multiplication order matters.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2"], caption: "Compose linear maps." },
      changes: ["W: m×n", "rank", "composition"],
      code: {
        lang: "python",
        label: "layer as a matrix",
        source:
          "import numpy as np\n\nX = np.random.randn(64, 784)     # 64 samples\nW = np.random.randn(128, 784)    # 784 → 128\nb = np.random.randn(128)\n\nH = X @ W.T + b                  # (64, 128)\nprint(H.shape)",
      },
    },
    {
      title: "Gradients tell you which way to move",
      body:
        "The gradient is the vector of partial derivatives: the direction of steepest increase. Gradient descent steps <i>against</i> it. The learning rate scales the step; too large diverges, too small crawls. Backpropagation is just the chain rule applied through the composition of layers.",
      diagram: { kind: "graph", active: ["a", "b", "d", "e"], caption: "Slope in every direction." },
      changes: ["partial ∂", "gradient ∇", "step −η∇"],
      callout: {
        kind: "insight",
        text: "If the loss is not decreasing, check the learning rate and the data pipeline before the architecture.",
      },
    },
    {
      title: "Least squares and SVD",
      body:
        "Fitting a line is projecting <code>y</code> onto the column space of <code>X</code>. The normal equations give the exact solution; SVD gives the stable one and reveals rank, conditioning and the principal directions. PCA is SVD on centred data — nothing more mysterious.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Project, solve, decompose." },
      changes: ["projection", "normal equations", "SVD"],
      code: {
        lang: "python",
        label: "stable least squares",
        source:
          "import numpy as np\n\nX = np.load('X.npy')\ny = np.load('y.npy')\n\nw, residuals, rank, s = np.linalg.lstsq(X, y, rcond=None)\nprint('rank', rank, 'condition', s[0] / s[-1])\n\nU, S, Vt = np.linalg.svd(X, full_matrices=False)",
      },
    },
  ],
  statistics: [
    {
      title: "A sample is a random variable",
      body:
        "You never observe the population, only a sample. The sample mean has its own distribution, and the standard error shrinks with √n. The central limit theorem is why a 30-row sample can support a normal approximation — and why 3 rows cannot.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "Repeated samples vary." },
      changes: ["population → sample", "SE = σ/√n", "CLT"],
      code: {
        lang: "python",
        label: "sampling distribution",
        source:
          "import numpy as np\n\nrng = np.random.default_rng(0)\npop = rng.normal(10, 2, 100_000)\n\nmeans = [rng.choice(pop, 30, replace=False).mean()\n         for _ in range(2000)]\nprint(np.std(means))   # ≈ 2 / sqrt(30)",
      },
    },
    {
      title: "Confidence intervals and tests",
      body:
        "A 95% interval is a procedure that covers the truth 95% of the time, not a 95% probability about this one interval. A p-value is the probability of data this extreme <i>if the null were true</i> — not the probability the null is true. State the assumptions before the number.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Estimate → interval → decision." },
      changes: ["α", "p-value", "assumptions"],
      callout: {
        kind: "warn",
        text: "Multiple comparisons inflate false positives. Correct with Bonferroni or Benjamini–Hochberg when testing many hypotheses.",
      },
    },
    {
      title: "Regression is conditional expectation",
      body:
        "OLS estimates <code>E[y | x]</code> under linearity. Residual plots reveal non-linearity and heteroscedasticity; coefficients are effects <i>holding other variables fixed</i>. A statistically significant coefficient with a tiny effect size is usually not worth shipping.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Fit the conditional mean." },
      changes: ["residuals", "held fixed", "effect size"],
      code: {
        lang: "python",
        label: "fit and diagnose",
        source:
          "import numpy as np\n\nX = np.load('X.npy'); y = np.load('y.npy')\nw, *_ = np.linalg.lstsq(X, y, rcond=None)\nres = y - X @ w\n\nprint('rmse', np.sqrt((res**2).mean()))\nprint('max |res|', np.abs(res).max())",
      },
    },
    {
      title: "Power before you run the test",
      body:
        "Sample size is a design decision. Baseline rate, minimum detectable effect, α and power determine n. Running an underpowered test and declaring “no difference” is the most common analytics error — absence of evidence is not evidence of absence.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Design the experiment." },
      changes: ["MDE", "power 0.8", "α 0.05"],
      code: {
        lang: "python",
        label: "two-proportion power",
        source:
          "import math\n\np1, p2 = 0.04, 0.045\nza, zb = 1.959963985, 0.841621234\np = (p1 + p2) / 2\n\nn = ((za * math.sqrt(2*p*(1-p)) +\n      zb * math.sqrt(p1*(1-p1) + p2*(1-p2))) / (p2-p1))**2\nprint(math.ceil(n))   # per arm",
      },
    },
  ],
  "computational-thinking": [
    {
      title: "Decompose until each piece is obvious",
      body:
        "A problem you cannot solve is usually several problems glued together. Separate input parsing, the core rule, and output formatting. Each piece should be testable without the others. This is not bureaucracy — it is how you avoid debugging three things at once.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Parse → compute → format." },
      changes: ["parse", "compute", "format"],
      callout: {
        kind: "tip",
        text: "Write the signature and a docstring before the body. If you cannot name the input and output, the design is not ready.",
      },
    },
    {
      title: "Pick the structure that matches the operation",
      body:
        "Membership → set. Ordered iteration → list. Keyed lookup → dict. Priority → heap. The right structure turns an O(n²) loop into O(n log n) without changing the algorithm's meaning. Complexity is a property of the data structure, not just the loop.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Structure drives complexity." },
      changes: ["set O(1)", "heap O(log n)", "dict O(1)"],
      code: {
        lang: "python",
        label: "duplicates in one pass",
        source:
          "def first_duplicate(xs):\n    seen = set()\n    for x in xs:\n        if x in seen:\n            return x\n        seen.add(x)\n    return None",
      },
    },
    {
      title: "Reason about growth, not seconds",
      body:
        "Big-O describes how work scales. A 10 ms O(n²) loop over 100 rows becomes 100 s over 10,000. Constants matter for small inputs; growth matters for the ones that hurt. Always state the input size when you quote a complexity.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "Growth curves diverge." },
      changes: ["n log n", "n²", "2ⁿ"],
      code: {
        lang: "text",
        label: "the practical ladder",
        source:
          "O(1)        < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)\n\n100 rows:   n² is fine\n1M rows:    n² is a dead project\n10M rows:   even n log n needs a cluster",
      },
    },
    {
      title: "Recursion is a stack you can see",
      body:
        "Every recursive call needs a base case and a smaller subproblem. Draw the call stack; if the depth is proportional to the input, you have a loop in disguise. Memoisation trades memory for time when subproblems repeat.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Base case + smaller input." },
      changes: ["base case", "stack depth", "memoise"],
      code: {
        lang: "python",
        label: "memoised recursion",
        source:
          "from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n: int) -> int:\n    if n < 2:\n        return n\n    return fib(n-1) + fib(n-2)",
      },
    },
  ],
  "machine-learning": [
    {
      title: "Frame the problem before the model",
      body:
        "Is the target a label, a number, or a ranking? What decision will the prediction change? A model without a decision is a science project. Write the metric that matches the cost of being wrong — accuracy is meaningless when 99% of rows are one class.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2"], caption: "Decision → target → metric." },
      changes: ["classification", "regression", "ranking"],
      callout: {
        kind: "insight",
        text: "The baseline is not a model. It is the number your model has to beat to justify its complexity.",
      },
    },
    {
      title: "Features and leakage",
      body:
        "A feature is a representation of the input available <i>at prediction time</i>. Anything computed from the future — or from the target — is leakage. Fit encoders and scalers inside cross-validation, never on the full dataset before splitting.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "Train/test boundary is a time boundary." },
      changes: ["fit on train", "transform test", "no future"],
      code: {
        lang: "python",
        label: "leakage-free pipeline",
        source:
          "from sklearn.pipeline import Pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\nmodel = Pipeline([\n    ('scale', StandardScaler()),\n    ('clf', LogisticRegression(max_iter=1000)),\n])\n# cross_val_score fits the scaler inside each fold",
      },
    },
    {
      title: "Train, then diagnose",
      body:
        "Start with a simple model and a held-out set. If train and validation scores diverge, you are overfitting; if both are poor, you are underfitting or the features are wrong. Learning curves tell you whether more data would help before you spend a week tuning.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d", "e"], caption: "Bias–variance trade-off." },
      changes: ["train vs valid", "learning curve", "regularise"],
      code: {
        lang: "python",
        label: "honest evaluation",
        source:
          "from sklearn.model_selection import cross_val_score\n\nscores = cross_val_score(model, X, y, cv=5,\n                          scoring='roc_auc')\nprint(scores.mean(), scores.std())",
      },
    },
    {
      title: "Calibration and failure modes",
      body:
        "A model can rank well and still be badly calibrated: a 0.8 prediction should be right about 80% of the time. Slice performance by segment, inspect the worst errors, and write down where the model must not be used. That document is part of the deliverable.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Rank, calibrate, slice." },
      changes: ["calibration", "slices", "blind spots"],
      code: {
        lang: "python",
        label: "calibration check",
        source:
          "from sklearn.calibration import calibration_curve\n\nprob, frac = calibration_curve(y, p, n_bins=10)\nfor a, b in zip(prob, frac):\n    print(f'{a:.2f} predicted → {b:.2f} observed')",
      },
    },
  ],
  "deep-learning": [
    {
      title: "A neuron is a weighted vote",
      body:
        "A unit computes <code>w·x + b</code> and applies a non-linearity. Without the non-linearity, stacked layers collapse into one linear map. ReLU is the default because it is cheap and avoids saturation; the network learns features, not rules.",
      diagram: { kind: "graph", active: ["a", "b", "c"], caption: "Weighted sum + activation." },
      changes: ["weights", "bias", "activation"],
      code: {
        lang: "python",
        label: "one unit",
        source:
          "import torch, torch.nn as nn\n\nunit = nn.Linear(in_features=4, out_features=1)\nx = torch.randn(3, 4)\nprint(unit(x).shape)   # (3, 1)",
      },
    },
    {
      title: "Backpropagation is the chain rule",
      body:
        "The forward pass computes the loss; the backward pass computes <code>∂loss/∂w</code> for every weight by chaining local derivatives. PyTorch builds a dynamic graph and calls <code>backward()</code>. If gradients vanish or explode, the issue is usually depth, activation or initialisation — not the optimiser.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Forward → loss → gradients." },
      changes: ["forward", "loss", "backward"],
      callout: {
        kind: "warn",
        text: "Calling backward() twice on the same graph without zeroing gradients accumulates them. zero_grad() is not optional.",
      },
    },
    {
      title: "Convolutions share weights",
      body:
        "A CNN slides a small kernel across the input, reusing the same weights at every position. That gives translation equivariance and far fewer parameters than a dense layer. Pooling reduces resolution; batch norm stabilises training; residual connections let gradients bypass layers.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Local receptive fields." },
      changes: ["kernel", "stride", "channels"],
      code: {
        lang: "python",
        label: "a small CNN",
        source:
          "import torch.nn as nn\n\nmodel = nn.Sequential(\n    nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(),\n    nn.MaxPool2d(2),\n    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(),\n    nn.AdaptiveAvgPool2d(1), nn.Flatten(),\n    nn.Linear(32, 10),\n)",
      },
    },
    {
      title: "Attention is a soft lookup",
      body:
        "A transformer replaces recurrence with attention: every position queries every other position and takes a weighted average of values. Multi-head attention learns several relations at once; positional encodings restore order. The cost is O(n²) in sequence length, which is why context windows matter.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d", "e", "f"], caption: "All-to-all attention." },
      changes: ["Q, K, V", "heads", "O(n²)"],
      code: {
        lang: "python",
        label: "attention scores",
        source:
          "import torch, torch.nn.functional as F\n\nq = torch.randn(2, 8, 64)   # batch, heads, dim\nk = torch.randn(2, 8, 64)\nscores = q @ k.transpose(-2, -1) / 64**0.5\nw = F.softmax(scores, dim=-1)",
      },
    },
  ],
  "big-data-analytics": [
    {
      title: "Name the mismatch",
      body:
        "Big data is not a size; it is a mismatch between the data and the machine. Volume breaks disk, velocity breaks batch latency, variety breaks schema. Write the mismatch down before choosing a framework — it is the difference between an architecture and a shopping list.",
      diagram: { kind: "pipeline", active: ["source", "stage1"], caption: "Volume, velocity, variety." },
      changes: ["volume → HDFS", "velocity → Kafka", "variety → lakehouse"],
      callout: {
        kind: "insight",
        text: "Every framework in this subject is an answer to one of those three mismatches.",
      },
    },
    {
      title: "HDFS: blocks and a metadata brain",
      body:
        "A file is cut into 128 MB blocks, each replicated three times across racks. The NameNode holds the block map in RAM; DataNodes store bytes and send heartbeats. Large sequential scans are the home turf; random reads and small files are not.",
      diagram: { kind: "cluster", active: ["client", "nn", "dn1", "dn2"], caption: "Client asks the NameNode, reads from DataNodes." },
      changes: ["128 MB blocks", "RF=3", "rack-aware"],
      code: {
        lang: "bash",
        label: "inspect",
        source:
          "hdfs dfsadmin -report | head -20\nhdfs fsck / -files -blocks -locations | head -20\nhdfs dfs -put data.parquet /raw/",
      },
    },
    {
      title: "Spark: a lazy DAG with lineage",
      body:
        "Transformations build a plan; actions run it. Narrow dependencies pipeline; wide dependencies shuffle. If a partition is lost, Spark recomputes it from lineage — which is why caching and checkpointing are correctness/performance tools, not decoration.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Plan → stages → tasks." },
      changes: ["lazy", "shuffle boundary", "lineage"],
      code: {
        lang: "python",
        label: "spark job",
        source:
          "df = (spark.read.parquet('s3://lake/raw/')\n      .filter('dt = \\'2024-05-01\\'')\n      .groupBy('country').count())\n\ndf.write.mode('overwrite').parquet('s3://lake/gold/country_counts')",
      },
    },
    {
      title: "Kafka and Flink: the live path",
      body:
        "Kafka is a replayable, partitioned log: keys give ordering, consumer groups give scale, offsets give delivery semantics. Flink adds event-time windows, large keyed state and checkpointed exactly-once. Together they are the streaming path most platforms run.",
      diagram: { kind: "stream", active: ["producer", "topic", "c1", "c2"], caption: "Producers append; consumers keep offsets." },
      changes: ["partition = order", "watermark", "checkpoint"],
      code: {
        lang: "java",
        label: "flink window",
        source:
          "events.keyBy(e -> e.tenant)\n      .window(TumblingEventTimeWindows.of(Time.minutes(5)))\n      .aggregate(new CountAgg());",
      },
    },
    {
      title: "Lakehouse: one copy, many engines",
      body:
        "Object storage plus an open table format (Iceberg, Delta, Hudi) gives ACID, time travel and schema evolution. Bronze lands raw, silver conforms, gold serves marts. Partition by day, compact weekly, expire snapshots — and let Trino query the same bytes Spark wrote.",
      diagram: { kind: "warehouse", active: ["raw", "bronze", "silver", "gold"], caption: "Medallion architecture." },
      changes: ["bronze → silver → gold", "hidden partitioning", "compaction"],
      code: {
        lang: "sql",
        label: "iceberg maintenance",
        source:
          "CALL catalog.system.rewrite_data_files(\n  table => 'lake.silver.events',\n  options => map('target-file-size-bytes','536870912'));\nCALL catalog.system.expire_snapshots(\n  table => 'lake.silver.events',\n  older_than => now() - interval '3' day);",
      },
    },
  ],
  "cloud-computing": [
    {
      title: "Pick the layer, not the vendor",
      body:
        "IaaS gives you a VM and the operating system. Managed services give you a running database or queue. Serverless gives you a function and a bill per request. The trade-off is always control versus operational load — choose the highest layer that meets the requirement.",
      diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Same request, different layers." },
      changes: ["IaaS", "managed", "serverless"],
      callout: {
        kind: "tip",
        text: "If nobody on the team wants to patch the OS, that is a requirement. Write it down.",
      },
    },
    {
      title: "Object storage is the data lake",
      body:
        "S3-style storage is cheap, durable and effectively infinite. It is not a filesystem and not a database: no random writes, no transactions, eventual consistency for overwrites. Open table formats add the missing semantics. Store once, query with many engines.",
      diagram: { kind: "table", active: ["rs1", "rs2", "rs3"], caption: "One bucket, many prefixes." },
      changes: ["PUT / GET", "no rename", "versioning"],
      code: {
        lang: "bash",
        label: "aws cli",
        source:
          "aws s3 mb s3://acme-lake\naws s3 cp events.parquet s3://acme-lake/raw/dt=2024-05-01/\naws s3 ls s3://acme-lake/raw/ --recursive | wc -l",
      },
    },
    {
      title: "Autoscaling is a feedback loop",
      body:
        "A load balancer health-checks targets; an autoscaling group adds or removes instances from a metric. The loop needs a warm-up period, a cooldown and a sane minimum, or it will oscillate. Stateful systems scale differently: partition count, not instance count, is the ceiling.",
      diagram: { kind: "cluster", active: ["nn", "dn1", "dn2", "dn3"], caption: "Metrics → group → instances." },
      changes: ["target tracking", "cooldown", "min / max"],
      code: {
        lang: "bash",
        label: "describe the loop",
        source:
          "aws autoscaling describe-policies \\\n  --auto-scaling-group-name bigdata-workers\naws cloudwatch get-metric-statistics \\\n  --namespace AWS/EC2 --metric-name CPUUtilization \\\n  --start-time 2024-05-01T00:00:00Z \\\n  --end-time 2024-05-01T01:00:00Z --period 300 --statistics Average",
      },
    },
    {
      title: "Cost and least privilege",
      body:
        "Tag resources, set a budget alarm, and review the top three line items weekly. IAM is the other half: roles for services, no long-lived access keys, read-only where possible. A data platform without least privilege is one leaked credential away from a very expensive month.",
      diagram: { kind: "request", active: ["client", "lb", "web1", "db"], caption: "Every hop needs an identity." },
      changes: ["tags", "budget alarm", "IAM roles"],
      code: {
        lang: "json",
        label: "least-privilege policy",
        source:
          "{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n  \"Resource\": \"arn:aws:s3:::acme-lake/raw/*\"\n}",
      },
    },
  ],
  "software-engineering": [
    {
      title: "Requirements are a design tool",
      body:
        "A requirement that cannot be tested is a wish. Write the observable behaviour, the failure behaviour and the non-functional limits (p95 latency, retention, availability). Ambiguity discovered here costs minutes; discovered in production it costs a weekend.",
      diagram: { kind: "pipeline", active: ["source", "stage1"], caption: "Behaviour → acceptance test." },
      changes: ["observable", "failure cases", "NFRs"],
      callout: {
        kind: "insight",
        text: "The most valuable sentence in a design doc is the one that says what the system will not do.",
      },
    },
    {
      title: "Design for change",
      body:
        "Modules should have one reason to change and hide their implementation. Dependencies point inward: domain logic does not import the web framework. This is not purity — it is what lets you swap Postgres for DynamoDB without rewriting the business rules.",
      diagram: { kind: "graph", active: ["a", "b", "c", "d"], caption: "Depend inward." },
      changes: ["cohesion", "coupling", "interfaces"],
      code: {
        lang: "python",
        label: "port and adapter",
        source:
          "class EventStore(Protocol):\n    def append(self, event: Event) -> None: ...\n\nclass PostgresEventStore:\n    def append(self, event: Event) -> None:\n        ...   # SQL lives here, not in the handler",
      },
    },
    {
      title: "CI is the product's memory",
      body:
        "Every push runs lint, type checks and tests. A red pipeline blocks the merge; a flaky test is quarantined, not ignored. The pipeline is the only thing that remembers the constraints after the author forgets them. Keep it under ten minutes or people will route around it.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Lint → test → build → deploy." },
      changes: ["lint", "pytest", "build"],
      code: {
        lang: "yaml",
        label: "ci",
        source:
          "steps:\n  - uses: actions/checkout@v4\n  - uses: actions/setup-python@v5\n    with: { python-version: '3.12' }\n  - run: pip install -r requirements.txt ruff pytest\n  - run: ruff check .\n  - run: pytest -q",
      },
    },
    {
      title: "Operability is a feature",
      body:
        "Structured logs with a request id, a /healthz endpoint, metrics, and a runbook are not extras. If the first time you think about failure is 3 a.m., the design is incomplete. Test the restore, not just the backup.",
      diagram: { kind: "request", active: ["client", "lb", "web1"], caption: "Logs, metrics, traces, alerts." },
      changes: ["structured logs", "healthz", "runbook"],
      code: {
        lang: "python",
        label: "health endpoint",
        source:
          "@app.get('/healthz')\ndef healthz():\n    with psycopg2.connect(DATABASE_URL) as conn:\n        conn.cursor().execute('SELECT 1')\n    return {'ok': True}",
      },
    },
  ],
  "system-commands": [
    {
      title: "The filesystem is the database",
      body:
        "Everything is a path: files, devices, sockets, processes under /proc. Permissions are three octal digits per owner/group/other. Links are cheap aliases; mounts attach filesystems. Knowing this turns “the file is missing” into a five-second diagnosis.",
      diagram: { kind: "table", active: ["rs1", "rs2"], caption: "Paths, inodes, permissions." },
      changes: ["path", "inode", "rwx"],
      code: {
        lang: "bash",
        label: "inspect",
        source:
          "ls -li /data/events\nstat /data/events\ndf -h /data\nmount | grep /data\nnamei -l /data/events/2024/part-0.parquet",
      },
    },
    {
      title: "Pipes are the original dataflow",
      body:
        "A pipe connects stdout to stdin; each stage runs concurrently and streams. <code>sort | uniq -c | sort -rn | head</code> is a five-stage pipeline with no code. The catch: most commands buffer, so memory is bounded by the largest sort, not the file.",
      diagram: { kind: "pipeline", active: ["source", "stage1", "stage2", "stage3"], caption: "Compose small tools." },
      changes: ["stdin/stdout", "streaming", "exit codes"],
      code: {
        lang: "bash",
        label: "top talkers",
        source:
          "zcat access.log.gz \\\n  | awk '{print $1}' \\\n  | sort \\\n  | uniq -c \\\n  | sort -rn \\\n  | head -10",
      },
    },
    {
      title: "Processes, signals and services",
      body:
        "A process has a PID, a parent, a working directory and limits. systemd owns services: restart policy, environment, resource limits, journald logs. <code>nohup</code> is not a supervisor. If a process must survive a reboot, it needs a unit file.",
      diagram: { kind: "cluster", active: ["nn", "dn1", "dn2"], caption: "PID 1 supervises." },
      changes: ["PID / PPID", "signals", "systemd"],
      code: {
        lang: "bash",
        label: "supervise",
        source:
          "systemctl status spark-worker\njournalctl -u spark-worker -n 50 --no-pager\nsystemctl restart spark-worker\nps -eo pid,ppid,rss,cmd --sort=-rss | head",
      },
    },
    {
      title: "Write a script that survives reruns",
      body:
        "Start with <code>set -euo pipefail</code>, quote every variable, and make the script idempotent. Check dependencies, fail loudly, and print what it did. A provisioning script you are afraid to run twice is a liability, not an asset.",
      diagram: { kind: "pipeline", active: ["stage1", "stage2", "stage3"], caption: "Fail fast, rerun safely." },
      changes: ["set -euo", "quote", "idempotent"],
      code: {
        lang: "bash",
        label: "provision.sh",
        source:
          "#!/usr/bin/env bash\nset -euo pipefail\n\n[[ $EUID -eq 0 ]] || { echo 'run as root'; exit 1; }\n\nexport DEBIAN_FRONTEND=noninteractive\napt-get update\napt-get install -y --no-install-recommends chrony jq\n\ninstall -d -m 0755 /data/hdfs\nchown -R hdfs:hdfs /data/hdfs || true\necho 'ok'",
      },
    },
  ],
};