import type { DiagramTemplate, NodeShape, NodeTone } from "./diagrams";

export interface ObjectSpec {
  id: string;
  name: string;
  shape: NodeShape;
  tone: NodeTone;
  summary: string;
  detail: string;
  template: DiagramTemplate;
}

const single = (
  id: string,
  label: string,
  shape: NodeShape,
  tone: NodeTone,
  sub?: string
): DiagramTemplate => ({
  kind: "graph",
  title: label,
  nodes: [
    {
      id,
      label,
      sub,
      pos: [0, 0, 0],
      shape,
      tone,
      size: shape === "db" ? [1.5, 1.1, 1.5] : shape === "sphere" ? undefined : [1.7, 1.05, 1.1],
    },
  ],
  edges: [],
});

export const objectSpecs: ObjectSpec[] = [
  {
    id: "box",
    name: "Rounded box",
    shape: "box",
    tone: "green",
    summary: "The default worker: stateless service, task, container or stage.",
    detail:
      "A RoundedBox with a 0.14 radius and 4 smoothness segments. Width 1.5, height 0.95, depth 1.0 by default. Boxes read as “things that do work” — web servers, mappers, consumers, pods.",
    template: single("box", "Box", "box", "green", "worker / task"),
  },
  {
    id: "cylinder",
    name: "Cylinder",
    shape: "cylinder",
    tone: "orange",
    summary: "A coordinator, broker, cache or metadata service.",
    detail:
      "A 40-segment cylinder, radius 0.72. The circular silhouette distinguishes a routing or coordination role from a plain worker. Load balancers, NameNodes, Kafka topics and Redis all use it.",
    template: single("cyl", "Cylinder", "cylinder", "orange", "coordinator"),
  },
  {
    id: "sphere",
    name: "Sphere",
    shape: "sphere",
    tone: "violet",
    summary: "A graph vertex: a person, document, account or any node in a network.",
    detail:
      "A 32×32 sphere with radius 0.62 and low roughness so it catches a highlight. Spheres are for graphs and similarity structures where the “thing” has no inside/outside.",
    template: single("sph", "Sphere", "sphere", "violet", "vertex"),
  },
  {
    id: "db",
    name: "Database",
    shape: "db",
    tone: "blue",
    summary: "Durable storage: Postgres, HDFS, S3, Iceberg, Cassandra.",
    detail:
      "A short cylinder plus a thin lighter disc on top, with a translucent inner disc. The stacked silhouette is the universal “storage” glyph. Used for the sink in almost every pipeline.",
    template: single("db", "Database", "db", "blue", "durable"),
  },
];

export const edgeTemplate: DiagramTemplate = {
  kind: "graph",
  title: "Edges and packets",
  nodes: [
    { id: "a", label: "Producer", pos: [-2.4, 0, 0], shape: "box", tone: "green", size: [1.5, 0.95, 1.0] },
    { id: "b", label: "Consumer", pos: [2.4, 0, 0], shape: "box", tone: "blue", size: [1.5, 0.95, 1.0] },
  ],
  edges: [{ from: "a", to: "b", label: "records" }],
};

export const idleTemplate: DiagramTemplate = {
  kind: "graph",
  title: "Active vs idle",
  nodes: [
    { id: "idle", label: "Idle", sub: "dimmed", pos: [-2.2, 0, 0], shape: "box", tone: "green", size: [1.5, 0.95, 1.0] },
    { id: "live", label: "Active", sub: "lit + ring", pos: [2.2, 0, 0], shape: "box", tone: "orange", size: [1.5, 0.95, 1.0] },
  ],
  edges: [],
};

export const toneSpecs: { tone: NodeTone; hex: string; label: string; meaning: string }[] = [
  { tone: "green", hex: "#b2d491", label: "Green", meaning: "compute, workers, healthy path" },
  { tone: "orange", hex: "#f3b57e", label: "Orange", meaning: "coordination, routing, metadata" },
  { tone: "blue", hex: "#a9c5e8", label: "Blue", meaning: "clients, queries, external actors" },
  { tone: "violet", hex: "#c9b6e8", label: "Violet", meaning: "storage, batch, state" },
  { tone: "rose", hex: "#eaa79d", label: "Rose", meaning: "risk, failure, human data" },
  { tone: "mint", hex: "#b9dfc4", label: "Mint", meaning: "edge, ingestion, glue services" },
];

export const templateKinds = [
  ["request", "Client → LB → 3 web nodes → DB"],
  ["pipeline", "Source → map → shuffle → reduce"],
  ["cluster", "NameNode + 4 DataNodes + client"],
  ["stream", "Producers → topic → 3 consumers"],
  ["table", "Client + master + 3 region servers"],
  ["consensus", "Leader + 2 followers + client"],
  ["cache", "App → cache → database"],
  ["warehouse", "Raw → bronze → silver → gold"],
  ["lambda", "Source → batch + speed → serving → query"],
  ["graph", "Six vertices, seven edges"],
  ["edge", "Devices → gateway → edge → cloud"],
] as const;

export const nodeAnatomy = [
  ["label", "The DOM label above the mesh. 10.5px, 700 weight when active, with an optional 8.5px sub-label."],
  ["mesh", "The 3D primitive. Rounded box, cylinder, sphere or database stack, all castShadow + receiveShadow."],
  ["ring", "A flat ring under active nodes. 0.85–1.0 radius, 16% ink, rendered on the ground plane."],
  ["position", "Tuple [x, y, z] in world units. The camera is orthographic at [9, 8.5, 11] looking at the origin."],
  ["tone", "One of six palette keys. Idle nodes are lerped 55% toward paper; active nodes keep full saturation."],
] as const;