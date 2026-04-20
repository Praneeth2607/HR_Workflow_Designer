import type { SerializedWorkflow } from '@/types/workflow';

export const WORKFLOW_TEMPLATES: SerializedWorkflow[] = [
  {
    id: 'tpl-onboarding',
    name: 'Basic Employee Onboarding',
    createdAt: new Date().toISOString(),
    nodes: [
      {
        id: 'start-1',
        type: 'start',
        position: { x: 100, y: 250 },
        data: {
          kind: 'start',
          title: 'Candidate Accepted',
          metadata: [],
        },
      },
      {
        id: 'task-1',
        type: 'task',
        position: { x: 400, y: 250 },
        data: {
          kind: 'task',
          title: 'Collect KYC Documents',
          description: 'Gather ID and Background Check',
          assignee: 'HR Admin',
          dueDate: '',
          customFields: [],
        },
      },
      {
        id: 'approval-1',
        type: 'approval',
        position: { x: 700, y: 250 },
        data: {
          kind: 'approval',
          title: 'Background Verification',
          approverRole: 'HRBP',
          autoApproveThreshold: 0,
        },
      },
      {
        id: 'auto-1',
        type: 'automated',
        position: { x: 1000, y: 250 },
        data: {
          kind: 'automated',
          title: 'Provision IT Workstation',
          actionId: 'create_ticket',
          actionParams: {
            project: 'IT-OPS',
            summary: 'Onboarding workstation setup for new hire.',
            priority: 'High',
          },
        },
      },
      {
        id: 'end-1',
        type: 'end',
        position: { x: 1300, y: 250 },
        data: {
          kind: 'end',
          endMessage: 'Onboarding complete',
          showSummary: true,
        },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1' },
      { id: 'e2', source: 'task-1', target: 'approval-1' },
      { id: 'e3', source: 'approval-1', target: 'auto-1' },
      { id: 'e4', source: 'auto-1', target: 'end-1' },
    ],
  },
  {
    id: 'tpl-leave',
    name: 'Leave Approval Flow',
    createdAt: new Date().toISOString(),
    nodes: [
      {
        id: 'start-1',
        type: 'start',
        position: { x: 100, y: 150 },
        data: {
          kind: 'start',
          title: 'Leave Requested',
          metadata: [],
        },
      },
      {
        id: 'approval-1',
        type: 'approval',
        position: { x: 400, y: 150 },
        data: {
          kind: 'approval',
          title: 'Manager Approval',
          approverRole: 'Direct Manager',
          autoApproveThreshold: 20,
        },
      },
      {
        id: 'auto-1',
        type: 'automated',
        position: { x: 700, y: 150 },
        data: {
          kind: 'automated',
          title: 'Update HRIS Database',
          actionId: 'update_hris',
          actionParams: {
            employeeId: '{user.id}',
            field: 'leave_balance',
            value: '-1',
          },
        },
      },
      {
        id: 'end-1',
        type: 'end',
        position: { x: 1000, y: 150 },
        data: {
          kind: 'end',
          endMessage: 'Leave request approved and logged',
          showSummary: false,
        },
      },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'approval-1' },
      { id: 'e2', source: 'approval-1', target: 'auto-1' },
      { id: 'e3', source: 'auto-1', target: 'end-1' },
    ],
  },
];
