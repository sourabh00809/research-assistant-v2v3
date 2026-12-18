export type EvidenceItem = {
  id: string;
  source_id: string;
  extraction_type: string;
  claim: string;
  support?: string;
  confidence?: "high" | "medium" | "low" | string;
  confidence_score?: number;
  extraction_method?: string;
  source_quote?: string;
  source_span?: string;
  paper_id?: string | null;
  chunk_id?: string | null;
  page_number?: number | null;
  semantic_score?: number | null;
  keyword_score?: number | null;
  retrieval_method?: string;
  source_type?: string | null;
  source_badges?: string[];
};

export type PaperComparison = {
  source_id: string;
  method: string;
  dataset: string;
  metrics: string;
  assumptions: string;
  limitations: string;
  future_work: string;
  baselines?: string;
  validation?: string;
  quality_score?: number;
  quality_flags?: string[];
};

export type EvidenceQualityReport = {
  id?: string;
  brief_id?: string;
  citation_coverage?: number;
  unsupported_claims?: string[];
  weak_methodology_signals?: string[];
  missing_datasets?: string[];
  missing_baselines?: string[];
  missing_metrics?: string[];
  missing_statistical_validation?: string[];
  speculative_conclusions?: string[];
  insufficient_evidence?: boolean;
  semantic_hits?: number;
  keyword_hits?: number;
  hybrid_hits?: number;
  embedding_coverage?: number;
  connectors_used?: string[];
  summary?: string;
  created_at?: string;
};

export type Brief = {
  id: string;
  question_id?: string;
  title: string;
  created_at?: string;
  question_interpretation?: string;
  key_findings?: string[];
  evidence_items: EvidenceItem[];
  paper_matrix?: PaperComparison[];
  methodology_assessment?: string[];
  weak_evidence_flags?: string[];
  open_problems?: string[];
  suggested_next_directions?: string[];
  baseline_recommendations?: string[];
  statistical_validation?: string[];
  memory_context_used?: string[];
  source_modes_used?: string[];
  provider_used?: string;
  provider_summary?: string;
  quality_report?: EvidenceQualityReport | null;
  bibliography?: string[];
  unsupported_claims?: string[];
  speculative_suggestions?: string[];
  memory_used?: string[];
};

export type ExperimentDataset = {
  name: string;
  source?: string;
  url?: string;
  confidence?: number;
  rationale?: string;
};

export type ExperimentBaseline = {
  name: string;
  description?: string;
  reference?: string;
  confidence?: number;
  rationale?: string;
};

export type ExperimentMetric = {
  name: string;
  formula?: string;
  higher_is_better?: boolean;
  rationale?: string;
};

export type ExperimentPlan = {
  id: string;
  title: string;
  description?: string;
  objective: string;
  hypothesis?: string;
  status: string;
  domain?: string;
  task?: string;
  template_id?: string | null;
  source_brief_id?: string | null;
  source_question_id?: string | null;
  hypothesis_id?: string | null;
  created_at?: string;
  updated_at?: string;
  datasets?: (ExperimentDataset | string)[];
  baselines?: (ExperimentBaseline | string)[];
  metrics?: (ExperimentMetric | string)[];
  ablations?: string[];
  risks?: string[];
  statistical_validation?: string[];
  validation_plan?: {
    strategy?: string;
    confidence_interval?: string;
    statistical_tests?: string[];
    correction?: string;
    [key: string]: unknown;
  } | null;
  ablation_config?: {
    variables?: string[];
    conditions?: string[];
    control?: string;
    [key: string]: unknown;
  } | null;
  implementation_template?: string;
  generated_script?: string;
  memory_used?: string[];
};

export type MemoryItem = {
  id: string;
  kind: string;
  content: string;
  source_ids?: string[];
  tags?: string[];
  status?: string;
  created_at?: string;
};

export type UploadedPaper = {
  id: string;
  project_id?: string;
  title?: string;
  filename?: string;
  content_type?: string;
  source_type?: string;
  storage_path?: string;
  status?: string;
  page_count?: number;
  chunk_count?: number;
  error?: string;
  embedding_status?: string;
  created_at?: string;
};

export type AgentDefinition = {
  id: string;
  type: string;
  name: string;
  goal: string;
  schedule: string;
  status: string;
};

export type AgentRun = {
  id: string;
  agent_id?: string;
  status: string;
  current_step?: string;
  steps?: { name: string; status: string; created_at?: string }[];
  decisions?: {
    id: string;
    action: string;
    reason: string;
    requires_approval: boolean;
    approved: boolean;
  }[];
  provider?: string;
  model?: string;
  started_at?: string;
  completed_at?: string | null;
  cost_usd?: number;
  warnings?: string[];
  errors?: string[];
};

export type NotificationRecord = {
  id: string;
  title: string;
  body: string;
  status: string;
};

export type ExecutionArtifact = {
  id: string;
  kind: string;
  content: string;
  run_id?: string;
  path?: string;
};

export type ResearchQuestion = {
  id: string;
  text: string;
  created_at: string;
  brief_id?: string | null;
  agent_run_id?: string | null;
};

export type Project = {
  id: string;
  name: string;
  description?: string | null;
  briefs: Brief[];
  questions?: ResearchQuestion[];
  memory: MemoryItem[];
  experiment_plans: ExperimentPlan[];
  uploaded_papers?: UploadedPaper[];
  autonomous_agents?: AgentDefinition[];
  autonomous_agent_runs?: AgentRun[];
  notifications?: NotificationRecord[];
  execution_artifacts?: ExecutionArtifact[];
  hypotheses?: unknown[];
  agent_runs?: AgentRun[];
};

export type GraphNode = {
  id: string;
  label?: string;
  kind?: string;
  summary?: string;
  x?: number;
  y?: number;
};

export type GraphEdge = {
  id?: string;
  source: string;
  target: string;
  label?: string;
  relation?: string;
};

export type GraphData = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type AdminHealth = {
  database?: Record<string, unknown>;
  redis_workers?: Record<string, unknown>;
  storage?: Record<string, unknown>;
  sandbox?: Record<string, unknown>;
  [key: string]: unknown;
};

export type AgentAudit = {
  run?: AgentRun;
  decisions?: AgentRun["decisions"];
  steps?: AgentRun["steps"];
  artifacts?: ExecutionArtifact[];
  [key: string]: unknown;
};

let _getToken: (() => Promise<string | null>) | null = null;

export function setTokenProvider(provider: () => Promise<string | null>) {
  _getToken = provider;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (_getToken) {
    try {
      const token = await _getToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    } catch {}
  }
  return headers;
}

export async function getSessionToken(): Promise<string | null> {
  if (_getToken) return _getToken();
  return null;
}

export async function api<T>(path: string): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(path, { credentials: "include", headers });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export async function postApi<T>(path: string, body: unknown): Promise<T> {
  return _fetchJson<T>("POST", path, body);
}

export async function patchApi<T>(path: string, body: unknown): Promise<T> {
  return _fetchJson<T>("PATCH", path, body);
}

export async function deleteApi(path: string): Promise<void> {
  const headers = await getAuthHeaders();
  const response = await fetch(path, { method: "DELETE", credentials: "include", headers });
  if (!response.ok) {
    throw new Error(await response.text());
  }
}

async function _fetchJson<T>(method: string, path: string, body: unknown): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  Object.assign(headers, await getAuthHeaders());
  const response = await fetch(path, {
    method,
    credentials: "include",
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}
