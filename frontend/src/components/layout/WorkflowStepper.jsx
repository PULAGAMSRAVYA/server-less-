import React from 'react';
import { useApp, WORKFLOW_STEPS } from '../../context/AppContext';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function WorkflowStepper() {
  const { activeWorkflowStep, completedSteps, navigateToWorkflowStep } = useApp();

  return (
    <div className="w-full bg-slate-900/90 border-b border-slate-800 p-3 px-6 overflow-x-auto select-none">
      <div className="flex items-center space-x-2 min-w-[900px] justify-between">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isActive = activeWorkflowStep === step.id;
          const isCompleted = completedSteps.includes(step.id);

          return (
            <React.Fragment key={step.id}>
              <div
                onClick={() => navigateToWorkflowStep(step.id)}
                className={`flex-1 flex items-center space-x-2 p-2 px-3 rounded-lg border cursor-pointer transition-all ${
                  isActive
                    ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 shadow-md shadow-cyan-950/50 scale-[1.02]'
                    : isCompleted
                    ? 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:border-slate-600'
                    : 'bg-slate-950/40 border-slate-800/60 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-mono font-bold shrink-0 ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 shadow-sm animate-pulse'
                    : isCompleted
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {isCompleted && !isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.id}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium leading-tight truncate">{step.name}</p>
                </div>
              </div>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${
                  completedSteps.includes(step.id + 1) ? 'text-cyan-500' : 'text-slate-700'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
