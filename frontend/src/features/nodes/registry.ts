import type { NodeKind, WorkflowNodeData } from '@/types/workflow';
import { StartNode } from './StartNode';
import { TaskNode } from './TaskNode';
import { ApprovalNode } from './ApprovalNode';
import { AutomatedNode } from './AutomatedNode';
import { EndNode } from './EndNode';
import type { ComponentType } from 'react';
import type { NodeProps } from '@xyflow/react';
import type { WorkflowNode } from '@/types/store';

// ─── Node Registry ────────────────────────────────────────────────────────────

export interface NodeRegistryEntry {
  component: ComponentType<NodeProps>;
  label: string;
  description: string;
  color: string;         // Tailwind bg color class
  textColor: string;     // Tailwind text color class
  borderColor: string;   // css hex for React Flow handle
  icon: string;          // lucide icon name
  defaultData: WorkflowNodeData;
}

export const NODE_REGISTRY: Record<NodeKind, NodeRegistryEntry> = {
  start: {
    component: StartNode,
    label: 'Start',
    description: 'Entry point of the workflow',
    color: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: '#10b981',
    icon: 'Play',
    defaultData: {
      kind: 'start',
      title: 'Start',
      metadata: [],
    },
  },
  task: {
    component: TaskNode,
    label: 'Task',
    description: 'A human task or action',
    color: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: '#3b82f6',
    icon: 'CheckSquare',
    defaultData: {
      kind: 'task',
      title: 'New Task',
      description: '',
      assignee: '',
      dueDate: '',
      customFields: [],
    },
  },
  approval: {
    component: ApprovalNode,
    label: 'Approval',
    description: 'Requires manager or HR approval',
    color: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: '#f59e0b',
    icon: 'UserCheck',
    defaultData: {
      kind: 'approval',
      title: 'Approval Step',
      approverRole: 'Manager',
      autoApproveThreshold: 0,
    },
  },
  automated: {
    component: AutomatedNode,
    label: 'Automated',
    description: 'System-triggered automated action',
    color: 'bg-violet-50',
    textColor: 'text-violet-700',
    borderColor: '#8b5cf6',
    icon: 'Zap',
    defaultData: {
      kind: 'automated',
      title: 'Automated Step',
      actionId: '',
      actionParams: {},
    },
  },
  end: {
    component: EndNode,
    label: 'End',
    description: 'Completion point of the workflow',
    color: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: '#f43f5e',
    icon: 'StopCircle',
    defaultData: {
      kind: 'end',
      endMessage: 'Workflow completed successfully.',
      showSummary: true,
    },
  },
};

// ─── React Flow node types map ────────────────────────────────────────────────

export const NODE_TYPES = Object.fromEntries(
  (Object.keys(NODE_REGISTRY) as NodeKind[]).map((k) => [k, NODE_REGISTRY[k].component])
) as Record<string, ComponentType<NodeProps>>;

// ─── Helper ───────────────────────────────────────────────────────────────────

export const getDefaultNodeData = (kind: NodeKind): WorkflowNodeData =>
  JSON.parse(JSON.stringify(NODE_REGISTRY[kind].defaultData));

export const createNewNode = (
  kind: NodeKind,
  position: { x: number; y: number }
): WorkflowNode => ({
  id: `${kind}-${Date.now()}`,
  type: kind,
  position,
  data: getDefaultNodeData(kind),
});
