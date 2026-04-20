import React from 'react';
import { WORKFLOW_TEMPLATES } from '@/data/templates';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Network, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TemplatesPageProps {
  onTemplateSelect: () => void;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({ onTemplateSelect }) => {
  const importWorkflow = useWorkflowStore((s) => s.importWorkflow);
  const clearWorkflow = useWorkflowStore((s) => s.clearWorkflow);

  const handleSelectTemplate = (templateId: string) => {
    const template = WORKFLOW_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      importWorkflow(JSON.stringify(template));
      onTemplateSelect();
    }
  };

  const handleCreateBlank = () => {
    clearWorkflow();
    onTemplateSelect();
  };

  return (
    <div className="flex-1 w-full bg-slate-50 overflow-y-auto p-12">
      <div className="max-w-5xl mx-auto space-y-10">
        
        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Workflow Templates</h1>
          <p className="text-lg text-slate-600 max-w-3xl">
            Choose a pre-built template to accelerate your HR process design, or start with a blank canvas to build a workflow entirely from scratch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Blank Canvas Card */}
          <Card 
            className="group cursor-pointer hover:border-primary hover:shadow-md transition-all border-dashed bg-transparent flex flex-col justify-center items-center py-12"
            onClick={handleCreateBlank}
          >
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white text-primary transition-colors">
              <Plus className="h-6 w-6" />
            </div>
            <CardTitle className="text-lg">Blank Canvas</CardTitle>
            <p className="text-sm text-slate-500 mt-2 text-center px-4">
              Start entirely from scratch
            </p>
          </Card>

          {/* Template Cards */}
          {WORKFLOW_TEMPLATES.map((template) => (
            <Card 
              key={template.id} 
              className="group cursor-pointer hover:border-primary hover:shadow-md hover:-translate-y-1 transition-all overflow-hidden flex flex-col"
              onClick={() => handleSelectTemplate(template.id)}
            >
              <div className="h-32 bg-slate-100 flex items-center justify-center border-b group-hover:bg-primary/5 transition-colors relative overflow-hidden">
                <Network className="h-16 w-16 text-slate-300 group-hover:text-primary/20 transition-colors" />
              </div>
              <CardContent className="p-6 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-slate-900">{template.name}</h3>
                <div className="mt-4 flex items-center justify-between text-sm text-slate-500 mt-auto">
                  <span className="font-medium bg-slate-100 px-2.5 py-0.5 rounded-full">
                    {template.nodes.length} Nodes
                  </span>
                  <div className="flex items-center text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0">
                    Use Template <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

        </div>
      </div>
    </div>
  );
};
