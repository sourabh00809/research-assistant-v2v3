"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowUpRight } from "lucide-react";
import { StatusBadge } from "../ui";

type NodeDef = {
  id: string;
  kind: string;
  label: string;
  detail: string;
  x: number;
  y: number;
};

const KIND_COLORS: Record<string, string> = {
  question: "var(--accent-2)",
  brief: "var(--accent)",
  evidence: "var(--accent)",
  paper: "var(--text-2)",
  experiment: "var(--ok)",
};

const NODE_DEFS: NodeDef[] = [
  {
    id: "q1",
    kind: "question",
    label: "How does retrieval quality shape reasoning?",
    detail:
      "The question is the root of the investigation. Every brief, evidence item and experiment plan keeps a link back to it.",
    x: 0,
    y: 230,
  },
  {
    id: "b1",
    kind: "brief",
    label: "Grounded research brief",
    detail:
      "A synthesis built from retrieved sources, with key findings, methodology assessment and open problems.",
    x: 240,
    y: 100,
  },
  {
    id: "b2",
    kind: "brief",
    label: "Methodology comparison",
    detail:
      "Papers compared across method, dataset, baselines, metrics, validation and limitations.",
    x: 240,
    y: 360,
  },
  {
    id: "e1",
    kind: "evidence",
    label: "Claim · supported",
    detail:
      "An extracted claim with confidence, semantic score, original quotation and retrieval trace.",
    x: 480,
    y: 40,
  },
  {
    id: "e2",
    kind: "evidence",
    label: "Method · dense retrieval",
    detail:
      "The extracted method links to the paper that reports it, so the reasoning can be inspected at the source.",
    x: 480,
    y: 220,
  },
  {
    id: "e3",
    kind: "evidence",
    label: "Limitation · noisy corpus",
    detail:
      "Limitations and open problems become first-class research objects, not footnotes.",
    x: 480,
    y: 400,
  },
  {
    id: "p1",
    kind: "paper",
    label: "Source paper",
    detail:
      "A retrieved paper from arXiv, PubMed, OpenAlex, Semantic Scholar, CORE or CrossRef.",
    x: 720,
    y: 40,
  },
  {
    id: "p2",
    kind: "paper",
    label: "Source paper",
    detail:
      "Each paper can be opened, inspected and kept in the project source library.",
    x: 720,
    y: 220,
  },
  {
    id: "p3",
    kind: "paper",
    label: "Source paper",
    detail:
      "Source identity and provenance remain visible wherever the evidence is used.",
    x: 720,
    y: 400,
  },
  {
    id: "x1",
    kind: "experiment",
    label: "Experiment plan",
    detail:
      "Objective, datasets, baselines, metrics and a generated script — exportable and reproducible.",
    x: 960,
    y: 220,
  },
];

const EDGES: Edge[] = [
  ["q1", "b1"],
  ["q1", "b2"],
  ["b1", "e1"],
  ["b1", "e2"],
  ["b2", "e3"],
  ["e1", "p1"],
  ["e2", "p2"],
  ["e3", "p3"],
  ["p1", "x1"],
  ["p2", "x1"],
  ["p3", "x1"],
].map(([source, target]) => ({
  id: `${source}-${target}`,
  source,
  target,
  type: "smoothstep",
  style: { stroke: "#334155", strokeWidth: 1 },
  markerEnd: { type: MarkerType.ArrowClosed, color: "#334155", width: 12, height: 12 },
}));

export default function LandingGraph() {
  const [selectedId, setSelectedId] = useState("b1");
  const selected = NODE_DEFS.find((node) => node.id === selectedId) ?? NODE_DEFS[0];

  const nodes: Node[] = useMemo(
    () =>
      NODE_DEFS.map((node) => {
        const color = KIND_COLORS[node.kind] ?? "var(--text-2)";
        const active = node.id === selectedId;
        return {
          id: node.id,
          position: { x: node.x, y: node.y },
          data: {
            label: (
              <div style={{ textAlign: "left", minWidth: 136 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 999,
                      background: color,
                      display: "inline-block",
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--font-jetbrains), monospace",
                      fontSize: 7,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "var(--text-3)",
                    }}
                  >
                    {node.kind}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 5,
                    fontSize: 10.5,
                    lineHeight: 1.35,
                    color: "var(--text)",
                    fontWeight: 500,
                  }}
                >
                  {node.label}
                </div>
              </div>
            ),
          },
          style: {
            width: 172,
            borderRadius: 10,
            border: `1px solid ${active ? color : "var(--line)"}`,
            background: active ? "var(--surface-2)" : "var(--surface)",
            padding: "9px 11px",
            boxShadow: active
              ? `0 0 0 1px ${color}, 0 18px 44px -28px ${color}`
              : "0 14px 36px -30px rgba(0,0,0,0.9)",
            transition: "border-color 180ms ease, box-shadow 180ms ease, background 180ms ease",
          },
        };
      }),
    [selectedId]
  );

  const related = EDGES.filter((edge) => edge.source === selected.id || edge.target === selected.id)
    .map((edge) => {
      const otherId = edge.source === selected.id ? edge.target : edge.source;
      return NODE_DEFS.find((node) => node.id === otherId);
    })
    .filter(Boolean) as NodeDef[];

  return (
    <div className="panel overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_300px]">
        <div className="relative h-[430px] border-b border-hairline lg:h-[500px] lg:border-b-0">
          <div className="pointer-events-none absolute left-4 top-4 z-10">
            <p className="kicker">Illustrative knowledge map</p>
            <p className="mt-1 text-[11px] text-ink3">Click a node to inspect the connection.</p>
          </div>
          <ReactFlow
            nodes={nodes}
            edges={EDGES}
            fitView
            fitViewOptions={{ padding: 0.18 }}
            minZoom={0.4}
            maxZoom={1.5}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable
            zoomOnScroll={false}
            panOnScroll
            onNodeClick={(_, node) => setSelectedId(node.id)}
            attributionPosition="bottom-left"
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={26} size={1} color="#26303d" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>

        <aside className="flex flex-col justify-between p-5">
          <div>
            <p className="kicker">Selected node</p>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge value={selected.kind} />
              <span className="font-mono text-[9px] text-ink3">{selected.id}</span>
            </div>
            <h3 className="mt-4 font-display text-[24px] leading-[1.08] tracking-[-0.025em] text-ink">
              {selected.label}
            </h3>
            <p className="mt-3 text-[12px] leading-relaxed text-ink2">{selected.detail}</p>

            <div className="mt-6 border-t border-hairline-soft pt-4">
              <p className="kicker">Connections</p>
              <ul className="mt-3 space-y-2">
                {related.slice(0, 5).map((node) => (
                  <li key={node.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className="flex w-full items-center justify-between gap-2 text-left text-[11px] text-ink2 transition hover:text-ink"
                    >
                      <span className="truncate">{node.label}</span>
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: KIND_COLORS[node.kind] ?? "var(--text-3)" }}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1.5 border-t border-hairline-soft pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ink3 transition hover:text-accent"
          >
            Open the live research graph
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
