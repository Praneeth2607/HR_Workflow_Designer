import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges, reconnectEdge } from '@xyflow/react';
import type { NodeChange, EdgeChange, Connection, Edge } from '@xyflow/react';
import type { WorkflowStore, HistoryEntry } from '@/types/store';
import type { WorkflowNode, WorkflowEdge } from '@/types/store';
import type { WorkflowNodeData, ValidationError } from '@/types/workflow';
import type { SerializedWorkflow } from '@/types/workflow';
import { getDefaultNodeData } from '@/features/nodes/registry';

const MAX_HISTORY = 50;

const saveHistory = (
  history: HistoryEntry[],
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  label: string = 'Automatic Snapshot'
): HistoryEntry[] => {
  const entry: HistoryEntry = {
    nodes: JSON.parse(JSON.stringify(nodes)),
    edges: JSON.parse(JSON.stringify(edges)),
    label,
    timestamp: new Date().toISOString(),
  };
  const next = [...history, entry];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
};

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  workflowName: 'Untitled Workflow',
  validationErrors: [],
  isSimulatorOpen: false,
  history: [],
  future: [],
  executionHistory: [],

  // ── Node Actions ──────────────────────────────────────────────────────────

  addNode: (node) =>
    set((state) => ({
      history: saveHistory(state.history, state.nodes, state.edges, `Added ${node.type} node`),
      future: [],
      nodes: [...state.nodes, node],
    })),

  updateNodeData: (nodeId, data) =>
    set((state) => {
      const node = state.nodes.find(n => n.id === nodeId);
      return {
        history: saveHistory(state.history, state.nodes, state.edges, `Updated ${node?.type || 'node'} configuration`),
        future: [],
        nodes: state.nodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n
        ),
      };
    }),

  deleteNode: (nodeId) =>
    set((state) => {
      const node = state.nodes.find(n => n.id === nodeId);
      return {
        history: saveHistory(state.history, state.nodes, state.edges, `Deleted ${node?.type || 'node'}`),
        future: [],
        nodes: state.nodes.filter((n) => n.id !== nodeId),
        edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
        selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
      };
    }),

  duplicateNode: (nodeId) =>
    set((state) => {
      const original = state.nodes.find((n) => n.id === nodeId);
      if (!original) return state;
      const newNode: WorkflowNode = {
        ...original,
        id: `${original.type ?? 'node'}-${Date.now()}`,
        position: { x: original.position.x + 60, y: original.position.y + 60 },
        data: JSON.parse(JSON.stringify(original.data)),
        selected: false,
      };
      return {
        history: saveHistory(state.history, state.nodes, state.edges, `Duplicated ${original.type || 'node'}`),
        future: [],
        nodes: [...state.nodes, newNode],
      };
    }),

  setNodes: (nodes) =>
    set(() => ({ nodes })),

  // ── Edge Actions ──────────────────────────────────────────────────────────

  setEdges: (edges) =>
    set(() => ({ edges })),

  deleteEdge: (edgeId) =>
    set((state) => ({
      history: saveHistory(state.history, state.nodes, state.edges, 'Deleted connection'),
      future: [],
      edges: state.edges.filter((e) => e.id !== edgeId),
    })),

  onEdgesDelete: (edgesToDelete) =>
    set((state) => ({
      history: saveHistory(state.history, state.nodes, state.edges, `Deleted ${edgesToDelete.length} connection(s)`),
      future: [],
      edges: state.edges.filter((e) => !edgesToDelete.some((del) => del.id === e.id)),
    })),

  // ── Selection ─────────────────────────────────────────────────────────────

  selectNode: (nodeId) =>
    set(() => ({ selectedNodeId: nodeId })),

  // ── Canvas State ──────────────────────────────────────────────────────────

  setWorkflowName: (name) => set(() => ({ workflowName: name })),
  setValidationErrors: (errors: ValidationError[]) => set(() => ({ validationErrors: errors })),
  setSimulatorOpen: (open) => set(() => ({ isSimulatorOpen: open })),

  // ── History ───────────────────────────────────────────────────────────────

  saveHistory: (label) =>
    set((state) => ({
      history: saveHistory(state.history, state.nodes, state.edges, label),
      future: [],
    })),

  undo: () =>
    set((state) => {
      if (state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1];
      const newFuture: HistoryEntry = {
        nodes: JSON.parse(JSON.stringify(state.nodes)),
        edges: JSON.parse(JSON.stringify(state.edges)),
        label: 'Undo Action',
        timestamp: new Date().toISOString(),
      };
      return {
        nodes: prev.nodes,
        edges: prev.edges,
        history: state.history.slice(0, -1),
        future: [...state.future, newFuture],
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[state.future.length - 1];
      const newHistory: HistoryEntry = {
        nodes: JSON.parse(JSON.stringify(state.nodes)),
        edges: JSON.parse(JSON.stringify(state.edges)),
        label: 'Redo Action',
        timestamp: new Date().toISOString(),
      };
      return {
        nodes: next.nodes,
        edges: next.edges,
        future: state.future.slice(0, -1),
        history: [...state.history, newHistory],
      };
    }),

  restoreHistory: (timestamp) =>
    set((state) => {
      const entry = state.history.find((h) => h.timestamp === timestamp);
      if (!entry) return state;
      return {
        nodes: JSON.parse(JSON.stringify(entry.nodes)),
        edges: JSON.parse(JSON.stringify(entry.edges)),
        future: [],
        history: saveHistory(state.history, state.nodes, state.edges, `Restored version from ${new Date(timestamp).toLocaleTimeString()}`),
      };
    }),

  addExecutionHistory: (result) =>
    set((state) => ({
      executionHistory: [
        {
          ...result,
          id: `exec-${Date.now()}`,
          workflowName: state.workflowName,
        },
        ...state.executionHistory,
      ].slice(0, 50), // Limit history
    })),

  // ── Import / Export ───────────────────────────────────────────────────────

  importWorkflow: (serialized) => {
    try {
      const data: SerializedWorkflow = JSON.parse(serialized);
      set(() => ({
        nodes: data.nodes as WorkflowNode[],
        edges: data.edges as WorkflowEdge[],
        workflowName: data.name,
        selectedNodeId: null,
        history: [],
        future: [],
        isSimulatorOpen: false, // Reset simulator on import
      }));
    } catch {
      console.error('Failed to import workflow');
    }
  },

  exportWorkflow: () => {
    const state = get();
    const serialized: SerializedWorkflow = {
      id: `wf-${Date.now()}`,
      name: state.workflowName,
      createdAt: new Date().toISOString(),
      nodes: state.nodes.map((n) => ({
        id: n.id,
        type: n.type ?? 'task',
        position: n.position,
        data: n.data,
      })),
      edges: state.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
      })),
    };
    return JSON.stringify(serialized, null, 2);
  },

  clearWorkflow: () =>
    set(() => ({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      validationErrors: [],
      history: [],
      future: [],
      isSimulatorOpen: false, // Reset simulator on clear
    })),
}));

// ── React Flow change handlers (used in canvas) ──────────────────────────────

export const useOnNodesChange = () => {
  const setNodes = useWorkflowStore((s) => s.setNodes);
  const nodes = useWorkflowStore((s) => s.nodes);
  return (changes: NodeChange[]) => {
    setNodes(applyNodeChanges(changes, nodes as any) as unknown as WorkflowNode[]);
  };
};

export const useOnEdgesChange = () => {
  const setEdges = useWorkflowStore((s) => s.setEdges);
  const edges = useWorkflowStore((s) => s.edges);
  return (changes: EdgeChange[]) => {
    setEdges(applyEdgeChanges(changes, edges as any) as unknown as WorkflowEdge[]);
  };
};

export const useOnConnect = () => {
  const setEdges = useWorkflowStore((s) => s.setEdges);
  const edges = useWorkflowStore((s) => s.edges);
  const saveHist = useWorkflowStore((s) => s.saveHistory);
  return (connection: Connection) => {
    saveHist();
    setEdges(addEdge({ ...connection, animated: false, style: { strokeWidth: 2 } } as any, edges as any) as unknown as WorkflowEdge[]);
  };
};

export const useOnReconnect = () => {
  const setEdges = useWorkflowStore((s) => s.setEdges);
  const edges = useWorkflowStore((s) => s.edges);
  const saveHist = useWorkflowStore((s) => s.saveHistory);
  return (oldEdge: Edge, newConnection: Connection) => {
    saveHist();
    setEdges(reconnectEdge(oldEdge, newConnection, edges as any) as unknown as WorkflowEdge[]);
  };
};
