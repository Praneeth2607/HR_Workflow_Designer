import React, { useEffect, useState } from 'react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { workflowApi } from '@/services/workflowApi';
import type { SimulationResult } from '@/types/workflow';
import { X, CheckCircle2, Circle, Loader2, AlertCircle, PlayCircle, TerminalSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const SimulatorPanel: React.FC = () => {
  const isSimulatorOpen = useWorkflowStore((s) => s.isSimulatorOpen);
  const setSimulatorOpen = useWorkflowStore((s) => s.setSimulatorOpen);
  const exportWorkflow = useWorkflowStore((s) => s.exportWorkflow);
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  
  const addExecutionHistory = useWorkflowStore((s) => s.addExecutionHistory);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (isSimulatorOpen) {
      if (validationErrors.length > 0) return;

      setLoading(true);
      setResult(null);
      setApiError(null);
      
      const payload = JSON.parse(exportWorkflow());
      
      workflowApi.simulateWorkflow(payload)
        .then((res) => {
          setResult(res);
          addExecutionHistory(res);
        })
        .catch((err) => setApiError(err.message))
        .finally(() => setLoading(false));
    } else {
      // Clear results when panel is closed to avoid "phantom logs" on re-open
      setResult(null);
      setApiError(null);
      setLoading(false);
    }
  }, [isSimulatorOpen, exportWorkflow, validationErrors, addExecutionHistory]);

  if (!isSimulatorOpen) return null;

  return (
    <div className="h-72 border-t bg-black text-emerald-400 font-mono flex flex-col relative z-20 animate-fade-in shadow-[0_-4px_24px_rgba(0,0,0,0.15)] flex-shrink-0">
      
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 bg-gray-950 text-gray-300">
        <div className="flex items-center gap-2">
          <TerminalSquare className="h-4 w-4 text-gray-400" />
          <h2 className="text-sm font-semibold tracking-wide uppercase">Simulation Console</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setSimulatorOpen(false)} className="h-6 w-6 text-gray-400 hover:text-white hover:bg-gray-800 rounded">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Terminal Content */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin text-sm leading-relaxed">
        
        {validationErrors.length > 0 ? (
          <div className="text-red-400">
            <div className="flex items-center gap-2 font-bold mb-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              <span>Workflow Validation Failed: Cannot Simulate</span>
            </div>
            <ul className="list-disc pl-8 space-y-1">
              {validationErrors.map((e, idx) => (
                <li key={idx}>
                  {e.message} {e.nodeId ? `(Node ID: ${e.nodeId})` : ''}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-gray-500 italic">Fix these errors on the canvas to proceed.</p>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            <p>Executing workflow engine...</p>
          </div>
        ) : apiError ? (
          <div className="text-red-400">
            <span className="font-bold">[ERROR]</span> API Simulation Failed: {apiError}
          </div>
        ) : result ? (
          <div className="space-y-4">
            <div className="font-bold text-gray-300">
              $ ./simulate-workflow --target "{JSON.parse(exportWorkflow()).name}"
            </div>
            
            <div className="space-y-2">
              {result.steps.map((step, idx) => (
                <div key={`${step.nodeId}-${idx}`} className="flex items-start gap-4 hover:bg-gray-900/50 p-1 rounded">
                  <span className="text-gray-500 w-24 shrink-0">
                    {new Date(step.timestamp).toLocaleTimeString()}
                  </span>
                  <span className={step.status === 'success' ? 'text-blue-400' : 'text-yellow-400'}>
                    [{step.kind.toUpperCase()}]
                  </span>
                  <span className="text-gray-200">
                    {step.message} <span className="text-gray-600">({step.nodeTitle})</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-800 flex items-center gap-2">
              <span className="text-emerald-500 font-bold">✓ Process completed with status 0.</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
