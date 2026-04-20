import React, { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { WorkflowCanvas } from '@/features/canvas/WorkflowCanvas';
import { Sidebar } from '@/features/sidebar/Sidebar';
import { NodeConfigForm } from '@/features/forms/NodeConfigForm';
import { SimulatorPanel } from '@/features/sandbox/SimulatorPanel';
import { TemplatesPage } from '@/features/templates/TemplatesPage';
import { HistoryPage } from '@/features/history/HistoryPage';
import { Network, Layers, History } from 'lucide-react';
import { Button } from '@/components/ui/button';

function App() {
  const [view, setView] = useState<'templates' | 'designer' | 'history'>('templates');

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Header */}
      <header className="h-14 border-b bg-card flex items-center px-6 shrink-0 shadow-sm z-10 relative">
        <Network className="h-5 w-5 text-primary mr-3" />
        <h1 className="font-bold text-lg tracking-tight">HR Workflow Designer</h1>

        <div className="ml-8 flex items-center space-x-2 border-l pl-8 border-border">
           <Button variant={view === 'templates' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('templates')}>
             <Layers className="h-4 w-4 mr-2" /> Templates
           </Button>
           <Button variant={view === 'designer' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('designer')}>
             <Network className="h-4 w-4 mr-2" /> Workspace
           </Button>
           <Button variant={view === 'history' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('history')}>
             <History className="h-4 w-4 mr-2" /> History
           </Button>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-1 rounded-full uppercase tracking-wider">
            Prototype
          </span>
        </div>
      </header>

      {view === 'templates' && (
        <TemplatesPage onTemplateSelect={() => setView('designer')} />
      )}
      
      {view === 'history' && (
        <HistoryPage onBack={() => setView('designer')} />
      )}

      {view === 'designer' && (
        <div className="flex flex-1 w-full overflow-hidden relative animate-fade-in animate-in">
          {/* Main Layout Workspace */}
          {/* Left Sidebar Palette */}
          <Sidebar />

          {/* Central Canvas Area */}
          <main className="flex-1 h-full flex flex-col relative border-r">
            <ReactFlowProvider>
              <div className="flex-1 relative">
                <WorkflowCanvas />
              </div>
            </ReactFlowProvider>
            <SimulatorPanel />
          </main>

          {/* Right Properties Panel */}
          <aside className="w-80 h-full bg-card z-10 shadow-[inset_1px_0_0_0_hsl(var(--border))]">
            <NodeConfigForm />
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
