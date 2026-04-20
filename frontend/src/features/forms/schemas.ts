import { z } from 'zod';

const keyValueSchema = z.object({
  key: z.string().min(1, 'Key is required'),
  value: z.string(),
});

export const startNodeSchema = z.object({
  kind: z.literal('start'),
  title: z.string().min(1, 'Title is required'),
  metadata: z.array(keyValueSchema),
});

export const taskNodeSchema = z.object({
  kind: z.literal('task'),
  title: z.string().min(1, 'Title is required'),
  description: z.string(),
  assignee: z.string(),
  dueDate: z.string(),
  customFields: z.array(keyValueSchema),
});

export const approvalNodeSchema = z.object({
  kind: z.literal('approval'),
  title: z.string().min(1, 'Title is required'),
  approverRole: z.string().min(1, 'Approver role is required'),
  autoApproveThreshold: z.number().min(0).max(100),
});

export const automatedNodeSchema = z.object({
  kind: z.literal('automated'),
  title: z.string().min(1, 'Title is required'),
  actionId: z.string().min(1, 'Action is required'),
  actionParams: z.record(z.string(), z.string()),
});

export const endNodeSchema = z.object({
  kind: z.literal('end'),
  endMessage: z.string().min(1, 'End message is required'),
  showSummary: z.boolean(),
});

export const nodeSchemas = {
  start: startNodeSchema,
  task: taskNodeSchema,
  approval: approvalNodeSchema,
  automated: automatedNodeSchema,
  end: endNodeSchema,
} as const;

export type StartNodeFormData = z.infer<typeof startNodeSchema>;
export type TaskNodeFormData = z.infer<typeof taskNodeSchema>;
export type ApprovalNodeFormData = z.infer<typeof approvalNodeSchema>;
export type AutomatedNodeFormData = z.infer<typeof automatedNodeSchema>;
export type EndNodeFormData = z.infer<typeof endNodeSchema>;
