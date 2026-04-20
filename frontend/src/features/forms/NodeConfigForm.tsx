import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { nodeSchemas } from './schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import type { WorkflowNode } from '@/types/store';
import { workflowApi } from '@/services/workflowApi';
import type { AutomationAction, StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData } from '@/types/workflow';

export const NodeConfigForm: React.FC = () => {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode = useWorkflowStore((s) => s.deleteNode);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) as WorkflowNode | undefined;
  
  const [automations, setAutomations] = React.useState<AutomationAction[]>([]);

  useEffect(() => {
    if (selectedNode?.type === 'automated') {
      workflowApi.getAutomations().then(setAutomations).catch(console.error);
    }
  }, [selectedNode?.type]);

  if (!selectedNode || !selectedNode.type) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-muted-foreground">
        <p>Select a node to edit its properties</p>
      </div>
    );
  }

  const kind = selectedNode.type as keyof typeof nodeSchemas;
  const FormComponent = FormMap[kind];

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold tracking-tight">Properties</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {FormComponent ? (
          <FormComponent node={selectedNode} updateNodeData={updateNodeData} automations={automations} />
        ) : (
          <p className="text-sm text-destructive">Unknown node type</p>
        )}
      </div>
      <div className="p-4 border-t bg-muted/30">
        <Button variant="destructive" className="w-full" onClick={() => deleteNode(selectedNode.id)}>
          <Trash2 className="mr-2 h-4 w-4" /> Delete Node
        </Button>
      </div>
    </div>
  );
};

// ─── Sub-forms ─────────────────────────────────────────────────────────────

const StartNodeForm: React.FC<{ node: WorkflowNode; updateNodeData: any }> = ({ node, updateNodeData }) => {
  const { register, control, watch, handleSubmit } = useForm<StartNodeData>({
    resolver: zodResolver(nodeSchemas.start),
    defaultValues: node.data as StartNodeData,
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'metadata' });

  useEffect(() => {
    const subscription = watch((value) => updateNodeData(node.id, value));
    return () => subscription.unsubscribe();
  }, [watch, updateNodeData, node.id]);

  return (
    <form className="space-y-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input {...register('title')} placeholder="Node Title" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Metadata Fields</Label>
          <Button type="button" variant="ghost" size="sm" onClick={() => append({ key: '', value: '' })}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <Input {...register(`metadata.${index}.key`)} placeholder="Key" className="w-1/2" />
            <Input {...register(`metadata.${index}.value`)} placeholder="Value" className="w-1/2" />
            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </form>
  );
};

const TaskNodeForm: React.FC<{ node: WorkflowNode; updateNodeData: any }> = ({ node, updateNodeData }) => {
  const { register, control, watch } = useForm<TaskNodeData>({
    resolver: zodResolver(nodeSchemas.task),
    defaultValues: node.data as TaskNodeData,
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'customFields' });

  useEffect(() => {
    const subscription = watch((value) => updateNodeData(node.id, value));
    return () => subscription.unsubscribe();
  }, [watch, updateNodeData, node.id]);

  return (
    <form className="space-y-4 pb-8">
      <div className="space-y-2"><Label>Title</Label><Input {...register('title')} /></div>
      <div className="space-y-2"><Label>Description</Label><Input {...register('description')} /></div>
      <div className="space-y-2"><Label>Assignee</Label><Input {...register('assignee')} /></div>
      <div className="space-y-2"><Label>Due Date</Label><Input type="date" {...register('dueDate')} /></div>

      <div className="pt-4 border-t space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-bold uppercase text-muted-foreground">Custom Fields</Label>
          <Button variant="ghost" size="sm" type="button" onClick={() => append({ key: '', value: '' })} className="h-7 px-2">
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </div>
        
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-2 items-start group">
            <Input size={1} className="h-8 text-xs" placeholder="Key" {...register(`customFields.${index}.key` as const)} />
            <Input size={1} className="h-8 text-xs" placeholder="Value" {...register(`customFields.${index}.value` as const)} />
            <Button variant="ghost" size="icon" type="button" onClick={() => remove(index)} className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </form>
  );
};

const ApprovalNodeForm: React.FC<{ node: WorkflowNode; updateNodeData: any }> = ({ node, updateNodeData }) => {
  const { register, watch } = useForm<ApprovalNodeData>({
    resolver: zodResolver(nodeSchemas.approval),
    defaultValues: node.data as ApprovalNodeData,
  });

  useEffect(() => {
    const subscription = watch((value) => updateNodeData(node.id, value));
    return () => subscription.unsubscribe();
  }, [watch, updateNodeData, node.id]);

  return (
    <form className="space-y-4">
      <div className="space-y-2"><Label>Title</Label><Input {...register('title')} /></div>
      <div className="space-y-2"><Label>Approver Role</Label><Input {...register('approverRole')} /></div>
      <div className="space-y-2">
        <Label>Auto-approve Threshold (%)</Label>
        <Input type="number" {...register('autoApproveThreshold', { valueAsNumber: true })} min="0" max="100" />
      </div>
    </form>
  );
};

const AutomatedNodeForm: React.FC<{ node: WorkflowNode; updateNodeData: any; automations: AutomationAction[] }> = ({ node, updateNodeData, automations }) => {
  const { register, watch, setValue } = useForm<AutomatedNodeData>({
    resolver: zodResolver(nodeSchemas.automated),
    defaultValues: node.data as AutomatedNodeData,
  });

  useEffect(() => {
    const subscription = watch((value) => updateNodeData(node.id, value));
    return () => subscription.unsubscribe();
  }, [watch, updateNodeData, node.id]);

  const selectedActionId = watch('actionId');
  const selectedAction = automations.find((a) => a.id === selectedActionId);

  return (
    <form className="space-y-4">
      <div className="space-y-2"><Label>Title</Label><Input {...register('title')} /></div>
      <div className="space-y-2">
        <Label>Action</Label>
        <select
          {...register('actionId')}
          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
        >
          <option value="">Select Action</option>
          {automations.map((a) => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
      </div>

      {selectedAction && (
        <Card className="mt-4">
          <CardHeader className="py-3 px-4"><CardTitle className="text-sm">Action Parameters</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {selectedAction.params.map((param) => (
              <div key={param} className="space-y-1">
                <Label className="text-xs">{param}</Label>
                <Input {...register(`actionParams.${param}` as any)} className="h-8 text-xs" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </form>
  );
};

const EndNodeForm: React.FC<{ node: WorkflowNode; updateNodeData: any }> = ({ node, updateNodeData }) => {
  const { register, watch } = useForm<EndNodeData>({
    resolver: zodResolver(nodeSchemas.end),
    defaultValues: node.data as EndNodeData,
  });

  useEffect(() => {
    const subscription = watch((value) => updateNodeData(node.id, value));
    return () => subscription.unsubscribe();
  }, [watch, updateNodeData, node.id]);

  return (
    <form className="space-y-4">
      <div className="space-y-2"><Label>End Message</Label><Input {...register('endMessage')} /></div>
      <div className="flex items-center gap-2 mt-4">
        <input type="checkbox" id="showSummary" {...register('showSummary')} className="h-4 w-4 rounded border-gray-300 text-primary" />
        <Label htmlFor="showSummary">Show Summary on completion</Label>
      </div>
    </form>
  );
};

const FormMap = {
  start: StartNodeForm,
  task: TaskNodeForm,
  approval: ApprovalNodeForm,
  automated: AutomatedNodeForm,
  end: EndNodeForm,
};
