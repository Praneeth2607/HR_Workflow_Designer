import React from 'react';
import { UserCheck } from 'lucide-react';
import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { ApprovalNodeData } from '@/types/workflow';
import { useWorkflowStore } from '@/store/useWorkflowStore';

export const ApprovalNode: React.FC<NodeProps> = ({ id, data }) => {
  const nodeData = data as ApprovalNodeData;
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const hasError = validationErrors.some((e) => e.nodeId === id);

  return (
    <BaseNode
      id={id}
      kind="approval"
      label="Approval"
      icon={<UserCheck size={12} />}
      color="bg-amber-50"
      textColor="text-amber-700"
      borderColor="#f59e0b"
      hasError={hasError}
    >
      <p className="font-medium text-foreground truncate">{nodeData.title || 'Approval Step'}</p>
      {nodeData.approverRole && (
        <p className="text-xs text-muted-foreground mt-0.5">Role: {nodeData.approverRole}</p>
      )}
      {nodeData.autoApproveThreshold > 0 && (
        <p className="text-xs text-muted-foreground">
          Auto-approve: {nodeData.autoApproveThreshold}%
        </p>
      )}
    </BaseNode>
  );
};
