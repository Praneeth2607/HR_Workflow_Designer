import type { WorkflowNode, WorkflowEdge } from '@/types/store';
import type { ValidationResult, ValidationError } from '@/types/workflow';

/**
 * Detects cycles using DFS and returns the cycle path if found.
 */
function getCyclePath(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] | null {
  const adj: Record<string, string[]> = {};
  for (const node of nodes) adj[node.id] = [];
  for (const edge of edges) {
    if (adj[edge.source]) adj[edge.source].push(edge.target);
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();
  const parentTrack: Record<string, string> = {};
  let cycleStartNode: string | null = null;
  let cycleEndNode: string | null = null;

  function dfs(nodeId: string): boolean {
    visited.add(nodeId);
    inStack.add(nodeId);
    for (const neighbor of adj[nodeId] ?? []) {
      if (!visited.has(neighbor)) {
        parentTrack[neighbor] = nodeId;
        if (dfs(neighbor)) return true;
      } else if (inStack.has(neighbor)) {
        cycleEndNode = nodeId;
        cycleStartNode = neighbor;
        return true;
      }
    }
    inStack.delete(nodeId);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (dfs(node.id)) {
        // Trace back to build the cycle
        const cycle = [];
        let curr = cycleEndNode;
        while (curr && curr !== cycleStartNode) {
          cycle.push(curr);
          curr = parentTrack[curr];
        }
        cycle.push(cycleStartNode!);
        return cycle.reverse(); // Standard ordering A -> B -> C -> A
      }
    }
  }
  return null;
}

/**
 * Validates the full workflow graph structure.
 */
export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): ValidationResult {
  const errors: ValidationError[] = [];

  if (nodes.length === 0) {
    return { valid: false, errors: [{ nodeId: '', message: 'Workflow has no nodes.' }] };
  }

  // 1. Exactly one Start node
  const startNodes = nodes.filter((n) => n.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ nodeId: '', message: 'Workflow must have exactly one Start node.' });
  } else if (startNodes.length > 1) {
    startNodes.forEach((n) =>
      errors.push({ nodeId: n.id, message: 'Only one Start node is allowed.' })
    );
  }

  // 2. At least one End node
  const endNodes = nodes.filter((n) => n.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ nodeId: '', message: 'Workflow must have at least one End node.' });
  }

  // 3. Orphaned nodes (no connections)
  const connectedIds = new Set<string>();
  edges.forEach((e) => {
    connectedIds.add(e.source);
    connectedIds.add(e.target);
  });
  nodes.forEach((n) => {
    if (!connectedIds.has(n.id) && n.type !== 'start' && nodes.length > 1) {
      errors.push({ nodeId: n.id, message: `Node "${(n.data as any).title ?? n.id}" is disconnected.` });
    }
  });

  // 4. Start node must be first (no incoming edges)
  if (startNodes.length === 1) {
    const startId = startNodes[0].id;
    const hasIncoming = edges.some((e) => e.target === startId);
    if (hasIncoming) {
      errors.push({ nodeId: startId, message: 'Start node cannot have incoming connections.' });
    }
  }

  // 5. Cycle detection
  const cycle = getCyclePath(nodes, edges);
  if (cycle) {
    const cycleNames = cycle.map(id => {
      const n = nodes.find(n => n.id === id);
      return n ? `"${(n.data as any).title ?? n.id}"` : `"${id}"`;
    });
    // Add the start node again to show the loop
    const firstNode = nodes.find(n => n.id === cycle[0]);
    cycleNames.push(firstNode ? `"${(firstNode.data as any).title ?? cycle[0]}"` : `"${cycle[0]}"`);
    
    errors.push({ 
      nodeId: cycle[0], 
      message: `Workflow contains an invalid cycle: ${cycleNames.join(' -> ')}` 
    });
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Returns a topologically ordered list of node IDs for simulation.
 */
export function topologicalSort(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const adj: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};
  for (const node of nodes) {
    adj[node.id] = [];
    inDegree[node.id] = 0;
  }
  for (const edge of edges) {
    adj[edge.source].push(edge.target);
    inDegree[edge.target] = (inDegree[edge.target] ?? 0) + 1;
  }

  const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
  const result: string[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    result.push(current);
    for (const neighbor of adj[current]) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) queue.push(neighbor);
    }
  }

  return result;
}
