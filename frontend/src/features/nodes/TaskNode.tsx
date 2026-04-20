import React from 'react';
import { CheckSquare } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { TaskNodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const TaskNode: React.FC<NodeProps> = ({ id, data }) => {
  const nodeData = data as TaskNodeData;
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const hasError = validationErrors.some((e) => e.nodeId === id);

  return (
    <BaseNode
      id={id}
      kind="task"
      label="Task"
      icon={<CheckSquare size={12} />}
      color="bg-blue-50"
      textColor="text-blue-700"
      borderColor="#3b82f6"
      hasError={hasError}
    >
      <p className="font-medium text-foreground truncate">{nodeData.title || 'Untitled Task'}</p>
      {nodeData.assignee && (
        <p className="text-xs text-muted-foreground mt-0.5">👤 {nodeData.assignee}</p>
      )}
      {nodeData.dueDate && (
        <p className="text-xs text-muted-foreground">📅 {nodeData.dueDate}</p>
      )}
    </BaseNode>
  );
};
