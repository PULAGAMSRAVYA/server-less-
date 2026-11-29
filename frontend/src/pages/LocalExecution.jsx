import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { executeServerlessFunction } from '../utils/codeEvaluator';
import TerminalPanel from '../components/ui/TerminalPanel';
import CodeEditor from '../components/ui/CodeEditor';
import { Terminal, Play, ArrowRight, Clock, CheckCircle2, XCircle, Code, Cpu } from 'lucide-react';

export default function LocalExecution() {
  const { selectedFunction, selectedEvent, recordExecution, navigateToWorkflowStep, addToast } = useApp();

  const [isExecuting, setIsExecuting] = useState(false);
  const [execResult, setExecResult] = useState(null);

  const handleRunLocally = async () => {
    if (!selectedFunction) {
      addToast('No Function', 'Please configure a function in Step 1.', 'error');
      return;
    }

    setIsExecuting(true);
    setExecResult(null);

    try {
      const res = await executeServerlessFunction(
        selectedFunction.code,
        selectedEvent?.payload || {},
        selectedFunction.envVars || {},
        selectedFunction.timeout || 5000
      );

      const fullRecord = {
        id: 'exec-loc-' + Date.now(),
        functionName: selectedFunction.name,
        eventType: selectedFunction.triggerType,
        status: res.status,
        duration: res.duration,
        retryCount: 0,
        startTime: res.startTime,
        endTime: res.endTime,
        payload: selectedEvent?.payload,
        output: res.output,
        error: res.error,
        logs: res.logs
      };

      setExecResult(fullRecord);
      recordExecution(fullRecord);

      if (res.status === 'SUCCESS') {
        addToast('Execution Succeeded', `Local function executed in ${res.duration}ms.`, 'success');
      } else {
        addToast('Execution Failed', res.error || 'Execution threw exception.', 'error');
      }
    } catch (err) {
      addToast('Runner Crash', err.message, 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 5 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <Terminal className="w-6 h-6 text-cyan-400" />
            <span>LOCAL FUNCTION EXECUTION MODULE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Execute serverless JavaScript handler in isolated local sandbox runner</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunLocally}
            disabled={isExecuting}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-lg shadow-xl shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isExecuting ? 'Running Code...' : 'Run Function Locally'}</span>
          </button>

          <button
            onClick={() => navigateToWorkflowStep(6)}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-2 transition-all"
          >
            <span>Step 6: Multi-Service Test</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Function Metadata Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Function Name</span>
          <span className="text-xs font-bold font-mono text-cyan-300 truncate block">{selectedFunction?.name || 'Handler'}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Runtime</span>
          <span className="text-xs font-bold font-mono text-slate-200 block">{selectedFunction?.runtime || 'nodejs18.x'}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Trigger Source</span>
          <span className="text-xs font-bold font-mono text-cyan-400 block">{selectedFunction?.triggerType || 'HTTP'}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Execution Status</span>
          <span className={`text-xs font-bold font-mono block ${
            execResult?.status === 'SUCCESS' ? 'text-emerald-400' : execResult?.status === 'FAILED' ? 'text-rose-400' : 'text-slate-400'
          }`}>
            {execResult?.status || 'NOT RUN'}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Duration</span>
          <span className="text-xs font-bold font-mono text-amber-400 block">{execResult ? `${execResult.duration} ms` : '-'}</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-mono text-slate-500 uppercase block">Timestamps</span>
          <span className="text-[10px] font-mono text-slate-400 block truncate">{execResult ? new Date(execResult.startTime).toLocaleTimeString() : '-'}</span>
        </div>
      </div>

      {/* Main Execution View: Code Editor Left, Terminal Console Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Source Code View */}
        <div className="lg:col-span-6 h-[420px]">
          <CodeEditor
            value={selectedFunction?.code || ''}
            readOnly={true}
            title={`Read-only Executed Code: ${selectedFunction?.name}.js`}
          />
        </div>

        {/* Console Terminal Logs View */}
        <div className="lg:col-span-6 h-[420px]">
          <TerminalPanel
            logs={execResult?.logs || ["> Click 'Run Function Locally' to launch local sandbox execution."]}
            title="Local Sandbox Stdout / Stderr Console"
          />
        </div>
      </div>

      {/* Output / Return Payload Inspector */}
      {execResult && (
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
          <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider">
            Execution Return Output Payload
          </h3>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto">
            {JSON.stringify(execResult.output || { error: execResult.error }, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
