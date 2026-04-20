import { http, HttpResponse } from 'msw';
import type { AutomationAction, SimulationResult, SimulationStep } from '@/types/workflow';
import type { SerializedWorkflow } from '@/types/workflow';
import { topologicalSort } from '@/utils/workflowValidator';

const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary', 'priority'] },
  { id: 'trigger_webhook', label: 'Trigger Webhook', params: ['url', 'payload'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const handlers = [
  // GET /api/automations
  http.get('/api/automations', async () => {
    await delay(400);
    return HttpResponse.json(MOCK_AUTOMATIONS);
  }),

  // POST /api/simulate
  http.post('/api/simulate', async ({ request }) => {
    await delay(800);
    const workflow = (await request.json()) as SerializedWorkflow;

    const nodes = workflow.nodes;
    const edges = workflow.edges;

    // Build a map id -> node
    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

    // Topological order using edges array directly (not WorkflowNode objects)
    const mockWorkflowNodes = nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
    }));
    const mockEdges = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    }));

    // Simple topo sort inline for mock
    const adj: Record<string, string[]> = {};
    const inDeg: Record<string, number> = {};
    for (const n of nodes) { adj[n.id] = []; inDeg[n.id] = 0; }
    for (const e of edges) {
      adj[e.source]?.push(e.target);
      inDeg[e.target] = (inDeg[e.target] ?? 0) + 1;
    }
    const queue = nodes.filter((n) => inDeg[n.id] === 0).map((n) => n.id);
    const order: string[] = [];
    while (queue.length) {
      const cur = queue.shift()!;
      order.push(cur);
      for (const nb of adj[cur]) {
        inDeg[nb]--;
        if (inDeg[nb] === 0) queue.push(nb);
      }
    }

    const steps: SimulationStep[] = order.map((id, idx) => {
      const node = nodeMap[id];
      const kind = node.type as any;
      const title = (node.data as any).title ?? (node.data as any).endMessage ?? 'Step';
      const now = new Date(Date.now() + idx * 1200).toISOString();

      let message = '';
      switch (kind) {
        case 'start': message = `Workflow initiated at "${title}".`; break;
        case 'task': message = `Task "${title}" assigned and awaiting completion.`; break;
        case 'approval': message = `Approval requested from ${(node.data as any).approverRole ?? 'manager'}.`; break;
        case 'automated': {
          const actionId = (node.data as any).actionId;
          const action = MOCK_AUTOMATIONS.find((a) => a.id === actionId);
          message = action
            ? `Automated action "${action.label}" executed successfully.`
            : `Automated step "${title}" executed.`;
          break;
        }
        case 'end': message = `Workflow completed: "${(node.data as any).endMessage}".`; break;
        default: message = `Processed step "${title}".`;
      }

      return {
        nodeId: id,
        nodeTitle: title,
        kind,
        status: 'success',
        message,
        timestamp: now,
      };
    });

    const result: SimulationResult = {
      success: true,
      steps,
      errors: [],
      executedAt: new Date().toISOString(),
    };

    return HttpResponse.json(result);
  }),
];
