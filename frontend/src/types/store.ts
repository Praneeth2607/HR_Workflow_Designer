import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData, ValidationError, SimulationResult } from './workflow';

// Re-export typed React Flow node
export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;

export interface SimulationHistoryEntry extends SimulationResult {
  workflowName: string;
  id: string;
}

// ─── Store State ─────────────────────────────────────────────────────────────

export interface HistoryEntry {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  label: string;
  timestamp: string;
}

export interface WorkflowStore {
  // State
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  workflowName: string;
  validationErrors: ValidationError[];
  isSimulatorOpen: boolean;
  history: HistoryEntry[];
  future: HistoryEntry[];
  executionHistory: SimulationHistoryEntry[];

  // Node actions
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  setNodes: (nodes: WorkflowNode[]) => void;

  // Edge actions
  setEdges: (edges: WorkflowEdge[]) => void;
  deleteEdge: (edgeId: string) => void;
  onEdgesDelete: (edges: WorkflowEdge[]) => void;

  // Selection
  selectNode: (nodeId: string | null) => void;

  // Canvas state
  setWorkflowName: (name: string) => void;
  setValidationErrors: (errors: ValidationError[]) => void;
  setSimulatorOpen: (open: boolean) => void;

  // History
  undo: () => void;
  redo: () => void;
  saveHistory: (label?: string) => void;
  restoreHistory: (timestamp: string) => void;
  addExecutionHistory: (result: SimulationResult) => void;

  // Import / Export
  importWorkflow: (serialized: string) => void;
  exportWorkflow: () => string;

  // Reset
  clearWorkflow: () => void;
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export interface UiState {
  rightPanelWidth: number;
  leftSidebarWidth: number;
}
