import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { runEventSimulation } from '../services/localSimulator';
import TerminalPanel from '../components/ui/TerminalPanel';
import { 
  PlayCircle, Sliders, Play, RotateCcw, ArrowRight, CheckCircle2, XCircle, Clock, AlertTriangle, RefreshCw
} from 'lucide-react';

export default function EventSimulator() {
  const { selectedFunction, selectedEvent, recordExecution, navigateToWorkflowStep, addToast } = useApp();

  // Simulation controls state
  const [delayMs, setDelayMs] = useState(200);
  const [maxRetries, setMaxRetries] = useState(1);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [timeoutMs, setTimeoutMs] = useState(selectedFunction?.timeout || 3000);
  const [order, setOrder] = useState('Sequential');

  // Running simulation state
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState('Idle');
  const [activeStatus, setActiveStatus] = useState('PENDING'); // PENDING, RUNNING, SUCCESS, FAILED, RETRYING, TIMEOUT
  const [simulationLogs, setSimulationLogs] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  const simulationSteps = [
    'Event Created',
    'Event Dispatched',
    'Function Triggered',
    'Function Executing',
    'Execution Completed',
    'Result Recorded'
  ];

  const handleStartSimulation = async () => {
    if (!selectedFunction) {
      addToast('No Function Selected', 'Please select a function in Step 1 before running simulation.', 'error');
      return;
    }

    setIsRunning(true);
    setActiveStatus('RUNNING');
    setSimulationLogs([]);
    setLastResult(null);

    const config = {
      delayMs: Number(delayMs),
      maxRetries: Number(maxRetries),
      simulateFailure,
      timeoutMs: Number(timeoutMs),
      order
    };

    try {
      const result = await runEventSimulation({
        func: selectedFunction,
        eventPayload: selectedEvent?.payload || { test: true },
        config,
        onStatusUpdate: ({ step, status, logs }) => {
          setActiveStep(step);
          setActiveStatus(status);
          setSimulationLogs(logs);
        }
      });

      setLastResult(result);
      setActiveStatus(result.status);
      recordExecution(result);

      if (result.status === 'SUCCESS') {
        addToast('Simulation Succeeded', `Event simulated cleanly in ${result.duration}ms.`, 'success');
      } else {
        addToast('Simulation Interrupted', `Simulation finished with status: ${result.status}`, 'error');
      }
    } catch (err) {
      setActiveStatus('FAILED');
      addToast('Simulation Error', err.message, 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 4 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <PlayCircle className="w-6 h-6 text-cyan-400" />
            <span>EVENT SIMULATION ENGINE INTERFACE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Faithful serverless event lifecycle, retries, backoff, and failure injection engine</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleStartSimulation}
            disabled={isRunning}
            className={`px-6 py-2.5 rounded-lg text-xs font-bold text-white shadow-xl flex items-center space-x-2 transition-all active:scale-95 ${
              isRunning ? 'bg-slate-700 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-cyan-500/20'
            }`}
          >
            {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isRunning ? 'Simulating Event...' : 'Start Simulation'}</span>
          </button>

          <button
            onClick={() => navigateToWorkflowStep(5)}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-2 transition-all"
          >
            <span>Step 5: Local Execution</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls Panel, Right Lifecycle Visualizer + Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Engine Configuration Parameters */}
        <div className="lg:col-span-4 p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-5">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider">Engine Simulation Controls</h3>
          </div>

          {/* Target Function Info */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
            <div className="text-slate-400 text-[10px]">TARGET FUNCTION</div>
            <div className="font-bold text-cyan-300">{selectedFunction?.name || 'UserFunction'}</div>
            <div className="text-slate-500 text-[10px]">{selectedFunction?.triggerType} Trigger | {selectedFunction?.memory}MB Memory</div>
          </div>

          {/* Event Delay Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <label className="text-slate-300">Event Delay</label>
              <span className="text-cyan-400 font-bold">{delayMs} ms</span>
            </div>
            <input
              type="range"
              min="0"
              max="2000"
              step="50"
              value={delayMs}
              onChange={(e) => setDelayMs(e.target.value)}
              className="w-full accent-cyan-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Retry Count Select */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">Retry Count Limit (0 - 5)</label>
            <select
              value={maxRetries}
              onChange={(e) => setMaxRetries(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
            >
              {[0, 1, 2, 3, 4, 5].map(r => (
                <option key={r} value={r}>{r} Retries Allowed</option>
              ))}
            </select>
          </div>

          {/* Failure Simulation Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <span className="text-xs font-mono text-slate-200 font-bold block">Failure Simulation</span>
              <span className="text-[10px] text-slate-500 font-mono">Inject realistic runtime failure</span>
            </div>
            <button
              onClick={() => setSimulateFailure(!simulateFailure)}
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold transition-all ${
                simulateFailure ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {simulateFailure ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Timeout input */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">Timeout Threshold (ms)</label>
            <input
              type="number"
              value={timeoutMs}
              onChange={(e) => setTimeoutMs(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
            />
          </div>

          {/* Event Order */}
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-300">Event Order</label>
            <div className="grid grid-cols-2 gap-2">
              {['Sequential', 'Concurrent'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setOrder(mode)}
                  className={`py-2 rounded-lg text-xs font-mono font-medium border transition-all ${
                    order === mode
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-500/50'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 8 Cols: Real-Time Simulation Status Visualizer */}
        <div className="lg:col-span-8 space-y-6">
          {/* Status Progression Bar */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider">
                Real-Time Simulation Lifecycle Tracker
              </h3>

              {/* Status Badge */}
              <span className={`px-3 py-1 rounded-full text-xs font-mono font-extrabold uppercase shadow ${
                activeStatus === 'SUCCESS'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : activeStatus === 'FAILED'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : activeStatus === 'RETRYING'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse'
                  : activeStatus === 'RUNNING'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 animate-pulse'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                {activeStatus}
              </span>
            </div>

            {/* Workflow steps flowchart */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {simulationSteps.map((stepName, i) => {
                const isCurrent = activeStep === stepName;
                const isPassed = simulationSteps.indexOf(activeStep) > i || activeStatus === 'SUCCESS';

                return (
                  <div
                    key={stepName}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isCurrent
                        ? 'bg-cyan-950/80 border-cyan-500/70 text-cyan-300 shadow-lg shadow-cyan-500/20 scale-105'
                        : isPassed
                        ? 'bg-slate-950 border-emerald-500/30 text-emerald-400'
                        : 'bg-slate-950 border-slate-800 text-slate-600'
                    }`}
                  >
                    <div className="text-[10px] font-mono font-bold mb-1 opacity-70">0{i + 1}</div>
                    <div className="text-[11px] font-semibold leading-tight">{stepName}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Terminal Console Log */}
          <div className="h-[320px]">
            <TerminalPanel
              logs={simulationLogs}
              title={`Simulation Output Stream - ${selectedFunction?.name || 'Handler'}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
