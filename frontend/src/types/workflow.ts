// ─── Node Types ─────────────────────────────────────────────────────────────

export type NodeKind = 'start' | 'task' | 'approval' | 'automated' | 'end';

// ─── Node Data Shapes ────────────────────────────────────────────────────────

export interface StartNodeData {
  kind: 'start';
  title: string;
  metadata: { key: string; value: string }[];
  [key: string]: any;
}

export interface TaskNodeData {
  kind: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: { key: string; value: string }[];
  [key: string]: any;
}

export interface ApprovalNodeData {
  kind: 'approval';
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
  [key: string]: any;
}

export interface AutomatedNodeData {
  kind: 'automated';
  title: string;
  actionId: string;
  actionParams: Record<string, any>;
  [key: string]: any;
}

export interface EndNodeData {
  kind: 'end';
  endMessage: string;
  showSummary: boolean;
  [key: string]: any;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── Automation Action (from API) ────────────────────────────────────────────

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

// ─── Simulation ──────────────────────────────────────────────────────────────

export type StepStatus = 'success' | 'skipped' | 'error' | 'pending';

export interface SimulationStep {
  nodeId: string;
  nodeTitle: string;
  kind: NodeKind;
  status: StepStatus;
  message: string;
  timestamp: string;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  errors: string[];
  executedAt: string;
}

// ─── Validation ──────────────────────────────────────────────────────────────

export interface ValidationError {
  nodeId: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ─── Workflow Serialization ──────────────────────────────────────────────────

export interface SerializedWorkflow {
  id: string;
  name: string;
  createdAt: string;
  nodes: Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    data: WorkflowNodeData;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: string | null;
    targetHandle?: string | null;
  }>;
}
