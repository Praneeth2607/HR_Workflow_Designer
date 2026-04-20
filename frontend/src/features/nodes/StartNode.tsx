import React from 'react';
import { Play } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { StartNodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const StartNode: React.FC<NodeProps> = ({ id, data }) => {
  const nodeData = data as StartNodeData;
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const hasError = validationErrors.some((e) => e.nodeId === id);

  return (
    <BaseNode
      id={id}
      kind="start"
      label="Start"
      icon={<Play size={12} />}
      color="bg-emerald-50"
      textColor="text-emerald-700"
      borderColor="#10b981"
      hasInput={false}
      hasError={hasError}
    >
      <p className="font-medium text-foreground truncate">{nodeData.title || 'Start'}</p>
      {nodeData.metadata.length > 0 && (
        <p className="text-xs text-muted-foreground mt-0.5">
          {nodeData.metadata.length} metadata field{nodeData.metadata.length > 1 ? 's' : ''}
        </p>
      )}
    </BaseNode>
  );
};
