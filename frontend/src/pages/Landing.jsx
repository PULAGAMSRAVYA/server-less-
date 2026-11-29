import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Zap, 
  ShieldCheck, 
  Cpu, 
  Terminal, 
  Activity, 
  ArrowRight, 
  Play, 
  Layers, 
  CheckCircle, 
  Server,
  Code,
  Database
} from 'lucide-react';

export default function Landing() {
  const { setActivePage, navigateToWorkflowStep } = useApp();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-[#0d1424] to-[#090d16] border border-slate-800 p-8 lg:p-14 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-medium">
            <Zap className="w-3.5 h-3.5" />
            <span>B.Tech Computer Science Capstone Project</span>
          </div>

          <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Serverless Local Development Environment
          </h1>

          <p className="text-lg text-slate-300 font-light leading-relaxed">
            Faithful Event Simulation for Reliable Serverless Application Testing. Debug, run, and benchmark cloud functions locally with zero latency, realistic event generation, and multi-service topology visualizer.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button
              onClick={() => setActivePage('dashboard')}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm rounded-xl transition-all shadow-xl shadow-cyan-500/25 flex items-center space-x-2 active:scale-95"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateToWorkflowStep(1)}
              className="px-6 py-3 bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm rounded-xl transition-all flex items-center space-x-2 active:scale-95"
            >
              <Play className="w-4 h-4 fill-current text-cyan-400" />
              <span>Explore 8-Step Workflow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Complete Workflow Visualization */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-100">Project Workflow Pipeline</h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">Sequential event-driven local execution lifecycle</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { step: '1. Collect Inputs', desc: 'Function code & Env vars', icon: Code, stepId: 1 },
            { step: '2. Prepare Dataset', desc: 'JSON schema validation', icon: CheckCircle, stepId: 2 },
            { step: '3. Event Generation', desc: 'HTTP, Queue, Storage, Cron', icon: Zap, stepId: 3 },
            { step: '4. Event Simulation', desc: 'Delays, retries & timeouts', icon: Activity, stepId: 4 },
            { step: '5. Local Execution', desc: 'Node VM local runner', icon: Terminal, stepId: 5 },
            { step: '6. Multi-Service', desc: 'Mesh dependency graph', icon: Server, stepId: 6 },
            { step: '7. Collect Results', desc: 'Inspect logs & status', icon: Layers, stepId: 7 },
            { step: '8. Dashboard / UI', desc: 'Live metrics & stream', icon: Cpu, stepId: 8 }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                onClick={() => navigateToWorkflowStep(item.stepId)}
                className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-cyan-500/40 hover:bg-slate-900 transition-all cursor-pointer group flex flex-col justify-between h-36"
              >
                <div>
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center mb-3 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-slate-200 leading-tight group-hover:text-cyan-300">{item.step}</h3>
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-1">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Problem vs Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-2xl border border-rose-900/40 bg-rose-950/10 space-y-4">
          <div className="inline-flex items-center space-x-2 text-rose-400 font-mono text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
            <span>THE PROBLEM IN CLOUD TESTING</span>
          </div>
          <h3 className="text-xl font-bold text-slate-100">Slow Cloud Deployment Cycles</h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed font-sans">
            <li className="flex items-start space-x-2">
              <span className="text-rose-400 font-bold">•</span>
              <span>Deploying serverless code to AWS Lambda or Azure Functions for every small change takes minutes per iteration.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-rose-400 font-bold">•</span>
              <span>Event payloads (SQS, S3, EventBridge) are difficult to mock accurately on local workstations.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-rose-400 font-bold">•</span>
              <span>Cloud execution logs are delayed, costly, and difficult to filter during development.</span>
            </li>
          </ul>
        </div>

        <div className="p-8 rounded-2xl border border-emerald-900/40 bg-emerald-950/10 space-y-4">
          <div className="inline-flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>THE CAPSTONE SOLUTION</span>
          </div>
          <h3 className="text-xl font-bold text-slate-100">Faithful Local Simulation Engine</h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed font-sans">
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span>Sub-millisecond local function execution using isolated JavaScript VM runtime sandbox.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span>Faithful simulation of HTTP, Queue, Storage, and Scheduled cron event structures.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-emerald-400 font-bold">•</span>
              <span>Real-time retry backoff, delay sliders, failure injection, and multi-service topology testing.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Technologies Used */}
      <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-6">
        <h3 className="text-lg font-bold text-slate-100 font-mono">Technologies & Architecture Stack</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-cyan-400 font-bold block mb-1">Frontend UI</span>
            <span className="text-slate-300">React + Vite + Tailwind CSS</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-indigo-400 font-bold block mb-1">Backend Server</span>
            <span className="text-slate-300">Node.js + Express REST API</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-emerald-400 font-bold block mb-1">Database Store</span>
            <span className="text-slate-300">MongoDB + In-Memory Fallback</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-amber-400 font-bold block mb-1">Simulation & Charts</span>
            <span className="text-slate-300">Recharts + Node VM Runner</span>
          </div>
        </div>
      </div>
    </div>
  );
}
