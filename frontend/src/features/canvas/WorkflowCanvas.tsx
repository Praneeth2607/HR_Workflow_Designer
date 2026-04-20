import React, { useRef, useCallback } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useReactFlow,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore, useOnNodesChange, useOnEdgesChange, useOnConnect, useOnReconnect } from '@/store/useWorkflowStore';
import { NODE_TYPES, createNewNode } from '@/features/nodes/registry';
import { Button } from '@/components/ui/button';
import { Undo2, Redo2, Download, Upload, PlayCircle, Copy } from 'lucide-react';
import type { NodeKind } from '@/types/workflow';
import { validateWorkflow } from '@/utils/workflowValidator';

export const WorkflowCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const addNode = useWorkflowStore((s) => s.addNode);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);
  const duplicateNode = useWorkflowStore((s) => s.duplicateNode);
  
  const undo = useWorkflowStore((s) => s.undo);
  const redo = useWorkflowStore((s) => s.redo);
  const history = useWorkflowStore((s) => s.history);
  const future = useWorkflowStore((s) => s.future);

  const exportWorkflow = useWorkflowStore((s) => s.exportWorkflow);
  const importWorkflow = useWorkflowStore((s) => s.importWorkflow);
  const setSimulatorOpen = useWorkflowStore((s) => s.setSimulatorOpen);
  const setValidationErrors = useWorkflowStore((s) => s.setValidationErrors);

  const onNodesChange = useOnNodesChange();
  const onEdgesChange = useOnEdgesChange();
  const onConnect = useOnConnect();
  const onReconnect = useOnReconnect();
  const onEdgesDelete = useWorkflowStore((s) => s.onEdgesDelete);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as NodeKind;
      if (!type) return;

      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNode(createNewNode(type, position));
    },
    [screenToFlowPosition, addNode]
  );

  const onSelectionChange = ({ nodes, edges }: { nodes: any[]; edges: any[] }) => {
    if (nodes.length === 1) {
      selectNode(nodes[0].id);
    } else {
      selectNode(null);
    }
  };

  const selectedEdge = useReactFlow().getEdges().find(e => e.selected);

  const handleRunSimulation = () => {
    const { valid, errors } = validateWorkflow(nodes, edges);
    setValidationErrors(errors);
    setSimulatorOpen(true);
  };

  const handleExport = () => {
    const data = exportWorkflow();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        importWorkflow(text);
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnect}
        onEdgesDelete={onEdgesDelete}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onSelectionChange={onSelectionChange}
        fitView
        className="bg-muted/10"
      >
        <Background gap={16} color="hsl(var(--muted-foreground))" size={1} />
        <MiniMap zoomable pannable nodeColor={(n) => 'hsl(var(--primary))'} maskColor="rgba(0,0,0,0.1)" />
        <Controls />

        {/* Toolbar Top Left */}
        <Panel position="top-left" className="flex items-center gap-2 bg-card p-2 rounded-lg border shadow-sm mt-4 ml-4">
          <Button variant="outline" size="sm" onClick={undo} disabled={history.length === 0}>
            <Undo2 className="h-4 w-4 mr-2" /> Undo
          </Button>
          <Button variant="outline" size="sm" onClick={redo} disabled={future.length === 0}>
            <Redo2 className="h-4 w-4 mr-2" /> Redo
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <Button variant="outline" size="icon" onClick={handleExport} title="Export JSON">
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleImport} title="Import JSON">
            <Upload className="h-4 w-4" />
          </Button>
        </Panel>

        {/* Selected Actions */}
        {(selectedNodeId || selectedEdge) && (
          <Panel position="bottom-center" className="flex items-center gap-2 bg-card p-2 rounded-full border shadow-lg mb-4">
            <span className="text-xs px-3 font-medium border-r">
              {selectedNodeId ? `Node: ${selectedNodeId}` : 'Edge Selected'}
            </span>
            {selectedNodeId && (
              <Button variant="ghost" size="sm" onClick={() => duplicateNode(selectedNodeId)}>
                <Copy className="h-4 w-4 mr-1" /> Duplicate
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-destructive hover:text-destructive hover:bg-destructive/10" 
              onClick={() => {
                if (selectedNodeId) deleteNode(selectedNodeId);
                if (selectedEdge) onEdgesDelete([selectedEdge as any]);
              }}
            >
              Delete {selectedNodeId ? 'Node' : 'Connection'}
            </Button>
          </Panel>
        )}

        {/* Run Simulation Panel Top Right */}
        <Panel position="top-right" className="mt-4 mr-4">
          <Button size="lg" className="shadow-lg font-semibold" onClick={handleRunSimulation}>
            <PlayCircle className="h-5 w-5 mr-2" /> Run / Simulate
          </Button>
        </Panel>
      </ReactFlow>
    </div>
  );
};
