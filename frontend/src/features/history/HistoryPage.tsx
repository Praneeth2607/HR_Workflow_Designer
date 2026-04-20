import React from 'react';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Card, CardTitle, CardContent } from '@/components/ui/card';
import { History, RotateCcw, Clock, ArrowLeft, TerminalSquare, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HistoryPageProps {
  onBack: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onBack }) => {
  const executionHistory = useWorkflowStore((s) => s.executionHistory);

  return (
    <div className="flex-1 w-full bg-slate-50 overflow-y-auto p-12">
      <div className="max-w-4xl mx-auto space-y-10">
        
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center">
              <History className="h-8 w-8 mr-3 text-primary" />
              Execution History
            </h1>
            <p className="text-slate-600">
              Track past workflow simulations and performance results.
            </p>
          </div>
          <Button variant="ghost" onClick={onBack} className="text-slate-500">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Workspace
          </Button>
        </div>

        {executionHistory.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 bg-white rounded-xl border border-dashed">
            <PlayCircle className="h-12 w-12 mb-4 opacity-20" />
            <p>No executions recorded yet.</p>
            <p className="text-sm">Run a simulation to see it in the history log.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {executionHistory.map((entry, index) => (
              <Card key={entry.id} className="overflow-hidden border-slate-200">
                <div className="bg-slate-100/50 border-b px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-white border flex items-center justify-center shadow-sm">
                      <TerminalSquare className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold">{entry.workflowName}</CardTitle>
                      <div className="flex items-center text-xs text-slate-400 font-medium">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(entry.executedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full",
                      entry.success ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                    )}>
                      {entry.success ? 'Success' : 'Failed'}
                    </span>
                  </div>
                </div>

                <CardContent className="p-0">
                  <div className="bg-slate-950 text-slate-300 font-mono text-[11px] p-6 max-h-60 overflow-y-auto scrollbar-thin">
                    <div className="space-y-2">
                      {entry.steps.map((step, sIdx) => (
                        <div key={sIdx} className="flex gap-4">
                          <span className="text-slate-600 shrink-0">
                            {new Date(step.timestamp).toLocaleTimeString([], { hour12: false })}
                          </span>
                          <span className={cn(
                            "shrink-0",
                            step.status === 'success' ? 'text-blue-400' : 'text-yellow-400'
                          )}>
                            [{step.kind.toUpperCase()}]
                          </span>
                          <span className="text-slate-400 shrink-0">({step.nodeTitle})</span>
                          <span className="text-slate-100">
                            {step.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
