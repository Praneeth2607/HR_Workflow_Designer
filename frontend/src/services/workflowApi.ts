import type { AutomationAction, SimulationResult, SimulationStep } from '@/types/workflow';
import type { WorkflowNode, WorkflowEdge } from '@/types/store';
import type { SerializedWorkflow } from '@/types/workflow';
import { topologicalSort } from '@/utils/workflowValidator';

const BASE_URL = '/api';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const workflowApi = {
  getAutomations: (): Promise<AutomationAction[]> =>
    apiFetch<AutomationAction[]>('/automations'),

  simulateWorkflow: (workflow: SerializedWorkflow): Promise<SimulationResult> =>
    apiFetch<SimulationResult>('/simulate', {
      method: 'POST',
      body: JSON.stringify(workflow),
    }),
};
