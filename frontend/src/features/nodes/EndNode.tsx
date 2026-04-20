import React from 'react';
import { StopCircle } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { EndNodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const EndNode: React.FC<NodeProps> = ({ id, data }) => {
  const nodeData = data as EndNodeData;
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const hasError = validationErrors.some((e) => e.nodeId === id);

  return (
    <BaseNode
      id={id}
      kind="end"
      label="End"
      icon={<StopCircle size={12} />}
      color="bg-rose-50"
      textColor="text-rose-700"
      borderColor="#f43f5e"
      hasOutput={false}
      hasError={hasError}
    >
      <p className="font-medium text-foreground truncate">
        {nodeData.endMessage || 'Workflow Complete'}
      </p>
      {nodeData.showSummary && (
        <p className="text-xs text-muted-foreground mt-0.5">📋 Summary enabled</p>
      )}
    </BaseNode>
  );
};
