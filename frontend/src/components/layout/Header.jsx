import React from 'react';
import { useApp } from '../../context/AppContext';
import { Zap, Server, Activity, RotateCcw, Play, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Header() {
  const { activePage, setActivePage, backendStatus, isDemoMode, setIsDemoMode, resetAllData, navigateToWorkflowStep } = useApp();

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0d1322]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center space-x-4">
        <div 
          onClick={() => setActivePage('landing')} 
          className="flex items-center space-x-2 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
                ServerlessSim
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                B.Tech CS Capstone
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono hidden sm:block">Faithful Local Event Simulation</p>
          </div>
        </div>

        <div className="h-5 w-[1px] bg-slate-800 hidden md:block"></div>

        {/* Current Active Location */}
        <div className="hidden md:flex items-center space-x-2 text-xs font-mono text-slate-400">
          <span className="text-slate-500">Platform</span>
          <span>/</span>
          <span className="text-cyan-400 font-medium capitalize">{activePage.replace('-', ' ')}</span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center space-x-3">
        {/* Quick Launch Demo Pipeline */}
        <button
          onClick={() => navigateToWorkflowStep(1)}
          className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-medium transition-all shadow-lg shadow-cyan-600/20 active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Run Workflow Wizard</span>
        </button>

        {/* Demo Mode Toggle */}
        <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs">
          <button
            onClick={() => setIsDemoMode(!isDemoMode)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors flex items-center space-x-1 ${
              isDemoMode ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>DEMO MODE</span>
          </button>
        </div>

        {/* Backend Status Indicator */}
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs font-mono">
          <Server className="w-3.5 h-3.5 text-slate-400" />
          <div className="flex items-center space-x-1.5">
            <span className={`w-2 h-2 rounded-full ${backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span className={backendStatus.online ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
              {backendStatus.online ? 'Node API Online' : 'Standalone Mode'}
            </span>
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={resetAllData}
          title="Reset sample dataset"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
