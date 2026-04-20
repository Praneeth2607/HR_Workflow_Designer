import React from 'react';
import { Zap } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AutomatedNodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const AutomatedNode: React.FC<NodeProps> = ({ id, data }) => {
  const nodeData = data as AutomatedNodeData;
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const hasError = validationErrors.some((e) => e.nodeId === id);

  return (
    <BaseNode
      id={id}
      kind="automated"
      label="Automated"
      icon={<Zap size={12} />}
      color="bg-violet-50"
      textColor="text-violet-700"
      borderColor="#8b5cf6"
      hasError={hasError}
    >
      <p className="font-medium text-foreground truncate">{nodeData.title || 'Automated Step'}</p>
      {nodeData.actionId && (
        <p className="text-xs text-muted-foreground mt-0.5">
          Action: <span className="font-mono">{nodeData.actionId}</span>
        </p>
      )}
    </BaseNode>
  );
};
