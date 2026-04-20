import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { NodeKind } from '@/types/workflow';

interface BaseNodeProps {
  id: string;
  kind: NodeKind;
  label: string;
  icon: React.ReactNode;
  color: string;       // Tailwind bg
  textColor: string;   // Tailwind text
  borderColor: string; // hex
  hasInput?: boolean;
  hasOutput?: boolean;
  children?: React.ReactNode;
  hasError?: boolean;
}

export const BaseNode: React.FC<BaseNodeProps> = ({
  id,
  kind,
  label,
  icon,
  color,
  textColor,
  borderColor,
  hasInput = true,
  hasOutput = true,
  children,
  hasError = false,
}) => {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const isSelected = selectedNodeId === id;

  return (
    <div
      className={cn(
        'relative min-w-[200px] rounded-lg border bg-card shadow-node transition-all duration-150',
        isSelected && 'ring-2 shadow-node-selected',
        hasError && 'border-destructive',
        !hasError && !isSelected && 'border-border',
      )}
      style={{
        '--tw-ring-color': borderColor,
        borderColor: isSelected ? borderColor : hasError ? undefined : undefined,
      } as React.CSSProperties}
    >
      {/* Header */}
      <div className={cn('flex items-center gap-2 px-3 py-2 rounded-t-lg', color)}>
        <span className={cn('flex-shrink-0', textColor)}>{icon}</span>
        <span className={cn('text-xs font-semibold uppercase tracking-wide', textColor)}>
          {label}
        </span>
        {hasError && (
          <span className="ml-auto text-destructive text-xs font-medium">⚠ Error</span>
        )}
      </div>

      {/* Body */}
      <div className="px-3 py-2.5 text-sm text-foreground">{children}</div>

      {/* Handles */}
      {hasInput && (
        <Handle
          type="target"
          position={Position.Left}
          style={{ background: borderColor, borderColor }}
        />
      )}
      {hasOutput && (
        <Handle
          type="source"
          position={Position.Right}
          style={{ background: borderColor, borderColor }}
        />
      )}
    </div>
  );
};
