import type { DiagramKind } from "./types";

export type NodeShape = "box" | "cylinder" | "sphere" | "db";
export type NodeTone = "ink" | "green" | "violet" | "orange" | "blue" | "rose" | "mint";

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  pos: [number, number, number];
  shape: NodeShape;
  tone: NodeTone;
  size?: [number, number, number];
}

export interface DiagramEdge {
  from: string;
  to: string;
  dashed?: boolean;
  label?: string;
}

export interface DiagramTemplate {
  kind: DiagramKind;
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** camera distance multiplier */
  zoom?: number;
}

const n = (
  id: string,
  label: string,
  pos: [number, number, number],
  shape: NodeShape = "box",
  tone: NodeTone = "green",
  sub?: string,
  size?: [number, number, number]
): DiagramNode => ({ id, label, pos, shape, tone, sub, size });

export const TEMPLATES: Record<DiagramKind, DiagramTemplate> = {
  request: {
    kind: "request",
    title: "Request path",
    zoom: 1,
    nodes: [
      n("client", "Client", [-4.8, 0, 0], "box", "blue", "browser / app"),
      n("lb", "Load balancer", [-1.6, 0, 0], "cylinder", "orange", "layer 7"),
      n("web1", "Web 01", [1.6, 0, -2.3], "box", "green"),
      n("web2", "Web 02", [1.6, 0, 0], "box", "green"),
      n("web3", "Web 03", [1.6, 0, 2.3], "box", "green"),
      n("db", "Database", [4.7, 0, 0], "db", "violet", "primary"),
    ],
    edges: [
      { from: "client", to: "lb", label: "HTTPS" },
      { from: "lb", to: "web1" },
      { from: "lb", to: "web2" },
      { from: "lb", to: "web3" },
      { from: "web1", to: "db", dashed: true },
      { from: "web2", to: "db", dashed: true },
      { from: "web3", to: "db", dashed: true },
    ],
  },
  pipeline: {
    kind: "pipeline",
    title: "Batch pipeline",
    nodes: [
      n("source", "Source", [-4.8, 0, 0], "cylinder", "blue", "files / DB"),
      n("stage1", "Map", [-1.6, 0, 0], "box", "green", "parse · filter"),
      n("stage2", "Shuffle", [1.6, 0, 0], "box", "orange", "partition · sort"),
      n("stage3", "Reduce", [4.8, 0, 0], "db", "violet", "aggregate"),
    ],
    edges: [
      { from: "source", to: "stage1", label: "records" },
      { from: "stage1", to: "stage2", label: "key → list" },
      { from: "stage2", to: "stage3", label: "reduce" },
    ],
  },
  cluster: {
    kind: "cluster",
    title: "HDFS cluster",
    nodes: [
      n("client", "Client", [-4.9, 0, 1.4], "box", "blue"),
      n("nn", "NameNode", [0, 0.5, -3], "cylinder", "orange", "metadata"),
      n("dn1", "DataNode 1", [-3.2, 0, 1.2], "box", "green", "block A1 · B2"),
      n("dn2", "DataNode 2", [0, 0, 2.1], "box", "green", "block A2 · C1"),
      n("dn3", "DataNode 3", [3.2, 0, 1.2], "box", "green", "block A3 · B1"),
      n("dn4", "DataNode 4", [0, 0, -0.4], "box", "mint", "block C2"),
    ],
    edges: [
      { from: "client", to: "nn", label: "where?" },
      { from: "nn", to: "dn1", dashed: true },
      { from: "nn", to: "dn2", dashed: true },
      { from: "nn", to: "dn3", dashed: true },
      { from: "client", to: "dn1", label: "read" },
      { from: "client", to: "dn3", dashed: true },
    ],
  },
  stream: {
    kind: "stream",
    title: "Log / event stream",
    nodes: [
      n("producer", "Producers", [-4.8, 0, 0], "box", "blue", "apps · agents"),
      n("topic", "Topic", [0, 0.4, 0], "cylinder", "orange", "partitions"),
      n("c1", "Consumer 1", [4.8, 0, -2.2], "box", "green", "offset 42"),
      n("c2", "Consumer 2", [4.8, 0, 0], "box", "green", "offset 42"),
      n("c3", "Consumer 3", [4.8, 0, 2.2], "box", "green", "offset 41"),
    ],
    edges: [
      { from: "producer", to: "topic", label: "append" },
      { from: "topic", to: "c1" },
      { from: "topic", to: "c2" },
      { from: "topic", to: "c3", dashed: true },
    ],
  },
  table: {
    kind: "table",
    title: "Wide-column table",
    nodes: [
      n("client", "Client", [-4.8, 0, 0], "box", "blue"),
      n("master", "Master", [0, 0.6, -3], "cylinder", "orange", "region map"),
      n("rs1", "RegionServer 1", [-2.4, 0, 1.4], "box", "green", "row 001–400"),
      n("rs2", "RegionServer 2", [1.2, 0, 1.4], "box", "green", "row 401–800"),
      n("rs3", "RegionServer 3", [0, 0, -0.6], "box", "mint", "row 801–1200"),
    ],
    edges: [
      { from: "client", to: "master", label: "lookup" },
      { from: "client", to: "rs1", label: "get / put" },
      { from: "client", to: "rs2", dashed: true },
      { from: "master", to: "rs1", dashed: true },
      { from: "master", to: "rs2", dashed: true },
    ],
  },
  consensus: {
    kind: "consensus",
    title: "Consensus group",
    nodes: [
      n("leader", "Leader", [0, 0.7, 0.4], "cylinder", "orange", "term 7"),
      n("f1", "Follower 1", [-3.2, 0, -1.8], "box", "green", "voted"),
      n("f2", "Follower 2", [3.2, 0, -1.8], "box", "green", "voted"),
      n("client", "Client", [0, 0, 3.4], "box", "blue", "write"),
    ],
    edges: [
      { from: "client", to: "leader", label: "append" },
      { from: "leader", to: "f1", label: "replicate" },
      { from: "leader", to: "f2", label: "replicate" },
      { from: "f1", to: "leader", dashed: true },
      { from: "f2", to: "leader", dashed: true },
    ],
  },
  cache: {
    kind: "cache",
    title: "Cache hierarchy",
    nodes: [
      n("app", "App", [-4.8, 0, 0], "box", "blue"),
      n("cache", "Cache", [0, 0.5, 0], "cylinder", "orange", "Redis · 1 ms"),
      n("db", "Database", [4.8, 0, 0], "db", "violet", "disk · 15 ms"),
    ],
    edges: [
      { from: "app", to: "cache", label: "GET key" },
      { from: "cache", to: "db", label: "miss", dashed: true },
      { from: "db", to: "cache", label: "fill", dashed: true },
    ],
  },
  warehouse: {
    kind: "warehouse",
    title: "Lakehouse layers",
    nodes: [
      n("raw", "Raw", [-4.8, 0, 0], "cylinder", "blue", "JSON · CSV"),
      n("bronze", "Bronze", [-1.6, 0, 0], "box", "orange", "append-only"),
      n("silver", "Silver", [1.6, 0, 0], "box", "green", "clean · typed"),
      n("gold", "Gold", [4.8, 0, 0], "db", "violet", "marts"),
    ],
    edges: [
      { from: "raw", to: "bronze", label: "ingest" },
      { from: "bronze", to: "silver", label: "conform" },
      { from: "silver", to: "gold", label: "aggregate" },
    ],
  },
  lambda: {
    kind: "lambda",
    title: "Lambda / Kappa",
    nodes: [
      n("source", "Source", [-4.8, 0, 0], "cylinder", "blue", "event log"),
      n("batch", "Batch layer", [-1.4, 1.1, -1.2], "box", "violet", "recompute"),
      n("speed", "Speed layer", [-1.4, 0, 1.6], "box", "orange", "last 1 h"),
      n("serve", "Serving", [2.2, 0.4, 0], "db", "green", "merge views"),
      n("query", "Query", [4.9, 0, 0], "box", "blue", "user"),
    ],
    edges: [
      { from: "source", to: "batch" },
      { from: "source", to: "speed" },
      { from: "batch", to: "serve" },
      { from: "speed", to: "serve", dashed: true },
      { from: "serve", to: "query" },
    ],
  },
  graph: {
    kind: "graph",
    title: "Distributed graph",
    nodes: [
      n("a", "A", [-3.4, 0, 0], "sphere", "green"),
      n("b", "B", [-1, 0, -2], "sphere", "violet"),
      n("c", "C", [-1, 0, 2], "sphere", "orange"),
      n("d", "D", [1.6, 0, -1], "sphere", "blue"),
      n("e", "E", [1.6, 0, 1.4], "sphere", "rose"),
      n("f", "F", [4, 0, 0], "sphere", "mint"),
    ],
    edges: [
      { from: "a", to: "b" },
      { from: "a", to: "c" },
      { from: "b", to: "d" },
      { from: "c", to: "e" },
      { from: "d", to: "f" },
      { from: "e", to: "f" },
      { from: "b", to: "e", dashed: true },
    ],
  },
  edge: {
    kind: "edge",
    title: "Edge to cloud",
    nodes: [
      n("device", "Devices", [-4.8, 0, 1.6], "box", "blue", "sensors"),
      n("gateway", "Gateway", [-2, 0, 0], "box", "mint", "MQTT"),
      n("edge", "Edge", [0.6, 0.4, 0], "cylinder", "orange", "stream · cache"),
      n("cloud", "Cloud", [4.4, 0, 0], "db", "violet", "lakehouse"),
    ],
    edges: [
      { from: "device", to: "gateway", label: "telemetry" },
      { from: "gateway", to: "edge", label: "batch" },
      { from: "edge", to: "cloud", label: "replicate", dashed: true },
    ],
  },
};

export const TONE_HEX: Record<NodeTone, string> = {
  ink: "#46413b",
  green: "#b2d491",
  violet: "#c9b6e8",
  orange: "#f3b57e",
  blue: "#a9c5e8",
  rose: "#eaa79d",
  mint: "#b9dfc4",
};