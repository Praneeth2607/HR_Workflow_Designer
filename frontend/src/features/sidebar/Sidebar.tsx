import React from 'react';
import { NODE_REGISTRY } from '@/features/nodes/registry';
import { Play, CheckSquare, UserCheck, Zap, StopCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NodeKind } from '@/types/workflow';

const icons: Record<string, React.ReactNode> = {
  Play: <Play size={16} />,
  CheckSquare: <CheckSquare size={16} />,
  UserCheck: <UserCheck size={16} />,
  Zap: <Zap size={16} />,
  StopCircle: <StopCircle size={16} />,
};

export const Sidebar: React.FC = () => {
  const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeType: NodeKind) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const nodeTypes = Object.entries(NODE_REGISTRY) as [NodeKind, typeof NODE_REGISTRY[NodeKind]][];

  return (
    <aside className="w-64 border-r bg-card h-full flex flex-col">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold tracking-tight">Node Palette</h2>
        <p className="text-xs text-muted-foreground mt-1">Drag nodes to canvas</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {nodeTypes.map(([type, meta]) => (
          <div
            key={type}
            className="group flex flex-col gap-1 p-3 rounded-md border cursor-grab hover:bg-accent hover:border-primary transition-all active:cursor-grabbing bg-background shadow-sm"
            draggable
            onDragStart={(e) => onDragStart(e, type)}
          >
            <div className="flex items-center gap-2">
              <span className={cn('p-1 rounded-sm', meta.color, meta.textColor)}>
                {icons[meta.icon]}
              </span>
              <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                {meta.label}
              </span>
            </div>
            <p className="text-xs text-muted-foreground pl-8">{meta.description}</p>
          </div>
        ))}
      </div>
    </aside>
  );
};
