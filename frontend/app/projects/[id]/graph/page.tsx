"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import type { GraphData, Project } from "../../../../lib/api";
import { api } from "../../../../lib/api";
import { useAuthGuard } from "../../../../components/useAuthGuard";
import { StatusBadge, LoadingSpinner, ErrorBanner, EmptyState } from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

const KIND_COLORS: Record<string, string> = {
  question: "var(--accent-2)",
  brief: "var(--accent)",
  evidence: "var(--accent)",
  claim: "var(--accent)",
  method: "var(--accent-2)",
  dataset: "var(--violet)",
  metric: "var(--ok)",
  baseline: "var(--warn)",
  limitation: "var(--danger)",
  future_work: "var(--text-2)",
  assumption: "var(--text-2)",
  source: "var(--text-2)",
  paper: "var(--text-2)",
  memory: "var(--violet)",
  experiment_plan: "var(--ok)",
  plan: "var(--ok)",
  hypothesis: "var(--violet)",
  gap: "var(--danger)",
  quality_report: "var(--text-2)",
};

const KIND_LABELS: Record<string, string> = {
  question: "Question",
  brief: "Brief",
  evidence: "Evidence",
  source: "Source",
  memory: "Memory",
  experiment_plan: "Experiment",
  hypothesis: "Hypothesis",
  gap: "Gap",
  quality_report: "Quality",
  claim: "Claim",
  method: "Method",
  dataset: "Dataset",
  metric: "Metric",
  baseline: "Baseline",
  limitation: "Limitation",
  future_work: "Future work",
  assumption: "Assumption",
};

function colorFor(kind?: string) {
  return (kind && KIND_COLORS[kind]) || "var(--text-2)";
}

function labelFor(kind?: string) {
  if (!kind) return "Node";
  return KIND_LABELS[kind] ?? kind.replace(/_/g, " ");
}

function linkFor(kind: string | undefined, projectId: string) {
  if (!kind) return `/projects/${projectId}/workspace`;
  if (["experiment_plan", "plan", "hypothesis"].includes(kind)) return `/projects/${projectId}/experiments`;
  if (["source", "paper"].includes(kind)) return `/projects/${projectId}/papers`;
  if (["memory"].includes(kind)) return `/projects/${projectId}/memory`;
  if (
    ["evidence", "claim", "method", "dataset", "metric", "baseline", "limitation", "future_work", "assumption"].includes(
      kind
    )
  ) {
    return `/projects/${projectId}/evidence`;
  }
  return `/projects/${projectId}/workspace`;
}

export default function GraphPage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, isLoading: projectsLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );

  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [graphLoading, setGraphLoading] = useState(true);
  const [graphError, setGraphError] = useState("");
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [search, setSearch] = useState("");
  const [hiddenKinds, setHiddenKinds] = useState<string[]>([]);

  const project = projects?.find((p) => p.id === projectId);

  useEffect(() => {
    if (!projectId || !isSignedIn) return;
    let cancelled = false;
    setGraphLoading(true);
    api<GraphData>(`/api/projects/${projectId}/graph`)
      .then((data) => {
        if (!cancelled) {
          setGraphData(data);
          setGraphError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setGraphError(err instanceof Error ? err.message : "Failed to load graph");
          setGraphData({ nodes: [], edges: [] });
        }
      })
      .finally(() => {
        if (!cancelled) setGraphLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, isSignedIn]);

  const kinds = useMemo(() => {
    const counts = new Map<string, number>();
    (graphData?.nodes ?? []).forEach((node) => {
      const kind = node.kind ?? "unknown";
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [graphData]);

  const { nodes, edges } = useMemo(() => {
    if (!graphData?.nodes) return { nodes: [] as Node[], edges: [] as Edge[] };
    const query = search.trim().toLowerCase();

    const visible = graphData.nodes.filter((node) => {
      const kind = node.kind ?? "unknown";
      if (hiddenKinds.includes(kind)) return false;
      return true;
    });

    const nodeIds = new Set(visible.map((node) => node.id));

    const nodes: Node[] = visible.map((node, index) => {
      const kind = node.kind ?? "unknown";
      const color = colorFor(kind);
      const isSelected = node.id === selectedNode?.id;
      const label = node.label || node.id;
      const matches =
        !query ||
        label.toLowerCase().includes(query) ||
        kind.toLowerCase().includes(query) ||
        (node.summary ?? "").toLowerCase().includes(query);

      return {
        id: node.id,
        position: {
          x: node.x ?? (index % 6) * 230,
          y: node.y ?? Math.floor(index / 6) * 140,
        },
        data: {
          kind,
          labelText: label,
          summary: node.summary ?? "",
          label: (
            <div style={{ textAlign: "left", minWidth: 138 }}>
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
                  {labelFor(kind)}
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
                {label.length > 82 ? `${label.slice(0, 82)}…` : label}
              </div>
            </div>
          ),
        },
        style: {
          width: 188,
          borderRadius: 10,
          border: `1px solid ${isSelected ? color : "var(--line)"}`,
          background: isSelected ? "var(--surface-2)" : "var(--surface)",
          padding: "9px 11px",
          opacity: matches ? 1 : 0.22,
          boxShadow: isSelected
            ? `0 0 0 1px ${color}, 0 18px 44px -28px ${color}`
            : "0 14px 36px -30px rgba(0,0,0,0.9)",
          transition: "opacity 180ms ease, border-color 180ms ease, box-shadow 180ms ease",
        },
      };
    });

    const edges: Edge[] = (graphData.edges ?? [])
      .filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
      .map((edge) => ({
        id: edge.id || `${edge.source}->${edge.target}`,
        source: edge.source,
        target: edge.target,
        type: "smoothstep",
        style: { stroke: "#334155", strokeWidth: 1 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#334155", width: 12, height: 12 },
      }));

    return { nodes, edges };
  }, [graphData, hiddenKinds, search, selectedNode?.id]);

  const selectedData = selectedNode?.data as
    | { labelText?: string; kind?: string; summary?: string }
    | undefined;

  const selectedKind = selectedData?.kind ?? "unknown";
  const selectedLabel = selectedData?.labelText ?? selectedNode?.id ?? "Selected node";
  const selectedSummary = selectedData?.summary ?? "";
  const connections = useMemo(() => {
    if (!selectedNode || !graphData?.edges) return [];
    return graphData.edges
      .filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id)
      .map((edge) => {
        const otherId = edge.source === selectedNode.id ? edge.target : edge.source;
        const other = graphData.nodes.find((node) => node.id === otherId);
        return { id: otherId, label: other?.label ?? otherId, kind: other?.kind ?? "unknown" };
      })
      .slice(0, 8);
  }, [selectedNode, graphData]);

  function toggleKind(kind: string) {
    setHiddenKinds((prev) =>
      prev.includes(kind) ? prev.filter((item) => item !== kind) : [...prev, kind]
    );
  }

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading graph..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  return (
    <SidebarLayout>
      <div className="flex h-[calc(100vh-57px)] flex-col lg:h-screen">
        <header className="border-b border-hairline bg-canvas px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="kicker">Projects / {project?.name ?? "Workspace"}</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="font-display text-[30px] leading-none tracking-[-0.035em] text-ink">
                  Research graph
                </h1>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink3">
                  {nodes.length} nodes · {edges.length} connections
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/projects/${projectId}/workspace`} className="btn btn-secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Link>
              <Link href={`/projects/${projectId}/evidence`} className="btn btn-secondary">
                Evidence
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[210px] flex-1 sm:max-w-[300px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
              <input
                className="input !py-2 !pl-9"
                placeholder="Search nodes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search graph nodes"
              />
            </div>
            <button
              type="button"
              onClick={() => setHiddenKinds([])}
              className={`rounded-full border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] transition ${
                hiddenKinds.length === 0
                  ? "border-accent bg-surface2 text-accent"
                  : "border-hairline bg-canvas2 text-ink2 hover:border-ink3 hover:text-ink"
              }`}
            >
              All
            </button>
            {kinds.map(([kind, count]) => {
              const hidden = hiddenKinds.includes(kind);
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => toggleKind(kind)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.1em] transition ${
                    hidden
                      ? "border-hairline bg-canvas2 text-ink3 line-through"
                      : "border-hairline bg-surface text-ink2 hover:border-ink3 hover:text-ink"
                  }`}
                >
                  <span
                    className="h-1 w-1 rounded-full"
                    style={{ background: colorFor(kind), opacity: hidden ? 0.35 : 1 }}
                  />
                  {labelFor(kind)}
                  <span className="text-ink3">{count}</span>
                </button>
              );
            })}
          </div>
        </header>

        {graphError && <div className="px-4 pt-4 sm:px-6"><ErrorBanner message={graphError} /></div>}

        <div className="relative min-h-0 flex-1">
          {graphLoading || projectsLoading ? (
            <div className="flex h-full items-center justify-center">
              <LoadingSpinner text="Loading research graph..." />
            </div>
          ) : nodes.length > 0 ? (
            <>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodeClick={(_, node) => setSelectedNode(node)}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                minZoom={0.2}
                maxZoom={2}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable
                attributionPosition="bottom-left"
                proOptions={{ hideAttribution: true }}
              >
                <Background variant={BackgroundVariant.Dots} gap={26} size={1} color="#26303d" />
                <Controls showInteractive={false} />
                <MiniMap
                  nodeColor={(node) => {
                    const data = node.data as { kind?: string };
                    return colorFor(data.kind);
                  }}
                  maskColor="rgba(9,12,18,0.72)"
                  pannable
                  zoomable
                />
              </ReactFlow>

              {selectedNode && (
                <aside className="panel absolute bottom-4 left-4 right-4 z-10 max-h-[48%] overflow-y-auto p-4 shadow-2xl lg:bottom-auto lg:left-auto lg:right-4 lg:top-4 lg:max-h-[calc(100%-2rem)] lg:w-[330px]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <StatusBadge value={selectedKind} />
                      <span className="font-mono text-[8px] text-ink3">{selectedNode.id}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedNode(null)}
                      className="rounded-md p-1 text-ink3 transition hover:bg-surface2 hover:text-ink"
                      aria-label="Close node details"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-[22px] leading-[1.1] tracking-[-0.02em] text-ink">
                    {selectedLabel}
                  </h2>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                    {labelFor(selectedKind)}
                  </p>
                  {selectedSummary && (
                    <p className="mt-3 text-[11px] leading-relaxed text-ink2">{selectedSummary}</p>
                  )}

                  <div className="mt-4 border-t border-hairline-soft pt-3">
                    <p className="kicker">Connections</p>
                    {connections.length ? (
                      <div className="mt-2 grid gap-1">
                        {connections.map((connection) => {
                          const target = nodes.find((node) => node.id === connection.id);
                          return (
                            <button
                              key={connection.id}
                              type="button"
                              onClick={() => target && setSelectedNode(target)}
                              className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1.5 text-left text-[10px] text-ink2 transition hover:bg-surface2 hover:text-ink"
                            >
                              <span className="truncate">{connection.label}</span>
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full"
                                style={{ background: colorFor(connection.kind) }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2 text-[10px] text-ink3">No direct connections in the current view.</p>
                    )}
                  </div>

                  <Link
                    href={linkFor(selectedKind, projectId)}
                    className="btn btn-secondary mt-4 w-full !py-2 text-[11px]"
                  >
                    Open linked research
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </aside>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center p-6">
              <div className="max-w-[420px] text-center">
                <EmptyState text="Run an investigation to populate the research graph with questions, briefs, evidence, papers and plans." />
                <Link href={`/projects/${projectId}/workspace#composer`} className="btn btn-primary mt-4">
                  Start an investigation
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
