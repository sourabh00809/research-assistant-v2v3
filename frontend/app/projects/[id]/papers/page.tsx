"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  FileText,
  Upload,
  FileSearch,
} from "lucide-react";
import type { Project } from "../../../../lib/api";
import { api } from "../../../../lib/api";
import { useAuthGuard } from "../../../../components/useAuthGuard";
import {
  Panel,
  EmptyState,
  StatusBadge,
  LoadingSpinner,
  PageHeader,
  ErrorBanner,
} from "../../../../components/ui";
import SidebarLayout from "../../../../components/SidebarLayout";

function paperTitle(paper: { title?: string; filename?: string }) {
  return paper.title || paper.filename || "Untitled paper";
}

export default function PapersPage() {
  const params = useParams();
  const { isLoaded, isSignedIn } = useAuthGuard();
  const projectId = params.id as string;
  const { data: projects, mutate, isLoading } = useSWR<Project[]>(
    isSignedIn ? "/api/v1/projects" : null,
    api
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [useUnstructured, setUseUnstructured] = useState(false);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const project = projects?.find((p) => p.id === projectId);
  const papers = project?.uploaded_papers ?? [];

  const filtered = papers.filter((paper) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      paperTitle(paper).toLowerCase().includes(query) ||
      (paper.filename ?? "").toLowerCase().includes(query) ||
      (paper.source_type ?? "").toLowerCase().includes(query)
    );
  });

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      let url = `/api/projects/${projectId}/papers/upload?filename=${encodeURIComponent(file.name)}`;
      if (useUnstructured) url += "&parser=unstructured";
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      if (!res.ok) throw new Error(await res.text());
      await mutate();
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    }
    setUploading(false);
  }

  if (!isLoaded) return <SidebarLayout><LoadingSpinner text="Loading..." /></SidebarLayout>;
  if (!isSignedIn) return null;

  if (isLoading) return <SidebarLayout><LoadingSpinner text="Loading papers..." /></SidebarLayout>;

  const processed = papers.filter((paper) => paper.status === "processed").length;
  const embedded = papers.filter((paper) => paper.embedding_status === "embedded").length;
  const chunks = papers.reduce((sum, paper) => sum + (paper.chunk_count ?? 0), 0);

  return (
    <SidebarLayout>
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow={`Projects / ${project?.name ?? "Workspace"}`}
          title="Source library"
          description="Upload PDFs and keep the primary sources that ground your investigation. Processed papers become available to retrieval and evidence extraction."
          actions={
            <>
              <Link href={`/projects/${projectId}/workspace`} className="btn btn-secondary">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Link>
              <Link href={`/projects/${projectId}/evidence`} className="btn btn-secondary">
                Evidence
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </>
          }
        >
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Papers", value: papers.length, detail: "in this project" },
              { label: "Processed", value: processed, detail: "text extracted" },
              { label: "Embedded", value: embedded, detail: "vector indexed" },
              { label: "Chunks", value: chunks, detail: "retrievable passages" },
            ].map((item) => (
              <div key={item.label} className="border-t border-hairline pt-3">
                <p className="kicker">{item.label}</p>
                <p className="mt-1.5 font-display text-[30px] leading-none tracking-tightest text-ink">
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] text-ink3">{item.detail}</p>
              </div>
            ))}
          </div>
        </PageHeader>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="grid gap-5">
            <Panel
              title="Papers"
              meta={`${filtered.length} of ${papers.length}`}
              actions={
                <div className="relative">
                  <FileSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink3" />
                  <input
                    className="input !w-[190px] !py-1.5 !pl-8 !text-[11px]"
                    placeholder="Filter papers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Filter papers"
                  />
                </div>
              }
            >
              {filtered.length ? (
                <div>
                  {filtered.map((paper, index) => (
                    <article
                      key={paper.id}
                      className="grid gap-3 border-t border-hairline-soft py-4 first:border-t-0 first:pt-0 sm:grid-cols-[30px_1fr_auto] sm:items-start"
                    >
                      <span className="pt-0.5 font-mono text-[10px] tracking-[0.12em] text-ink3">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[13px] font-medium text-ink">{paperTitle(paper)}</h3>
                          <StatusBadge value={paper.status ?? "uploaded"} />
                          {paper.embedding_status && paper.embedding_status !== "pending" && (
                            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                              {paper.embedding_status}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate font-mono text-[9px] text-ink3" title={paper.filename}>
                          {paper.filename ?? paper.storage_path ?? paper.id}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                          <span>{paper.source_type ?? "pdf"}</span>
                          {paper.page_count ? <span>{paper.page_count} pages</span> : null}
                          {paper.chunk_count ? <span>{paper.chunk_count} chunks</span> : null}
                          {paper.created_at ? (
                            <span>{new Date(paper.created_at).toLocaleDateString()}</span>
                          ) : null}
                        </div>
                        {paper.error ? (
                          <p className="mt-2 text-[10px] leading-relaxed text-danger">{paper.error}</p>
                        ) : null}
                      </div>
                      <span className="hidden font-mono text-[8px] uppercase tracking-[0.1em] text-ink3 sm:block">
                        {paper.content_type?.replace("application/", "") ?? "file"}
                      </span>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  text={
                    search
                      ? "No papers match your filter."
                      : "Upload a PDF or run an investigation to populate the source library."
                  }
                />
              )}
            </Panel>
          </div>

          <aside className="grid gap-6 self-start lg:sticky lg:top-6">
            <Panel title="Upload a paper" meta="PDF">
              <div className="grid gap-4">
                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-hairline bg-canvas2 px-4 py-7 text-center transition hover:border-ink3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface text-accent">
                    <Upload className="h-4 w-4" />
                  </span>
                  <span className="mt-3 text-[12px] font-medium text-ink2">Choose a PDF</span>
                  <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.12em] text-ink3">
                    text is extracted and chunked
                  </span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf"
                    className="sr-only"
                    onChange={handleUpload}
                  />
                </label>

                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={useUnstructured}
                    onChange={(e) => setUseUnstructured(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-hairline bg-canvas2 accent-[var(--accent)]"
                  />
                  <span>
                    <span className="block text-[11px] font-medium text-ink2">Enhanced parsing</span>
                    <span className="block font-mono text-[8px] uppercase tracking-[0.1em] text-ink3">
                      Unstructured API · requires key
                    </span>
                  </span>
                </label>

                {uploadError && <ErrorBanner message={uploadError} />}

                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleUpload}
                  className="btn btn-primary w-full"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload paper"}
                </button>
              </div>
            </Panel>

            <Panel title="Library notes" meta="provenance">
              <dl className="grid gap-3">
                {[
                  ["Extraction", "Text and page structure are extracted on upload."],
                  ["Chunking", "Passages become retrievable evidence candidates."],
                  ["Embedding", "Vectors power semantic search inside the project."],
                  ["Grounding", "Only stored sources can appear in brief citations."],
                ].map(([term, definition]) => (
                  <div key={term} className="border-t border-hairline-soft pt-2.5 first:border-t-0 first:pt-0">
                    <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink">
                      <BookOpen className="h-3 w-3 text-ink3" />
                      {term}
                    </dt>
                    <dd className="mt-0.5 pl-[18px] text-[10px] leading-relaxed text-ink3">{definition}</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="Source types" meta="accepted">
              <div className="flex flex-wrap gap-1.5">
                {["pdf", "arxiv", "semantic scholar", "pubmed", "seed"].map((type) => (
                  <span
                    key={type}
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas2 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink3"
                  >
                    <FileText className="h-2.5 w-2.5" />
                    {type}
                  </span>
                ))}
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </SidebarLayout>
  );
}
