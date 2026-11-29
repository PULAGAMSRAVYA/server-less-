import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings as SettingsIcon, Server, Database, Activity, Trash2, RotateCcw, Shield, CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const { isDemoMode, setIsDemoMode, backendStatus, resetAllData, addToast } = useApp();

  const [apiUrl, setApiUrl] = useState('http://localhost:5000/api');

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
          <SettingsIcon className="w-6 h-6 text-cyan-400" />
          <span>SYSTEM & CONFIGURATION SETTINGS</span>
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">Manage local serverless runtime environment, database connections, and capstone demonstration mode</p>
      </div>

      {/* Demo Mode Toggle Section */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Capstone Demo Mode</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">Pre-loads realistic sample functions, event records, and execution metrics for instant project demonstration</p>
          </div>

          <button
            onClick={() => {
              setIsDemoMode(!isDemoMode);
              addToast('Demo Mode Changed', `Demo Mode is now ${!isDemoMode ? 'Enabled' : 'Disabled'}.`, 'info');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all shadow ${
              isDemoMode ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isDemoMode ? 'DEMO MODE ACTIVE' : 'STANDARD MODE'}
          </button>
        </div>
      </div>

      {/* Backend & Database Status Section */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-5">
        <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
          <Server className="w-4 h-4 text-cyan-400" />
          <span>Backend Server & Database Configuration</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 text-[10px]">EXPRESS API STATUS</span>
            <div className="flex items-center space-x-2">
              <span className={`w-2.5 h-2.5 rounded-full ${backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
              <span className="font-bold text-slate-200">{backendStatus.online ? 'Online (Connected)' : 'Standalone Fallback'}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 text-[10px]">DATABASE STORE</span>
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-cyan-300">{backendStatus.dbType || 'in-memory'}</span>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-mono text-slate-400">API Gateway Endpoint URL</label>
          <input
            type="text"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Danger Zone: Clear / Reset Data */}
      <div className="p-6 rounded-2xl border border-rose-900/40 bg-rose-950/10 space-y-4">
        <h3 className="text-sm font-bold text-rose-400 flex items-center space-x-2 font-mono">
          <Trash2 className="w-4 h-4" />
          <span>Reset Dataset & Clear Local History</span>
        </h3>
        <p className="text-xs text-slate-300">Resets sample functions, generated events, and execution history back to initial capstone baseline.</p>

        <button
          onClick={resetAllData}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold rounded-lg shadow-lg flex items-center space-x-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Sample Dataset</span>
        </button>
      </div>
    </div>
  );
}
