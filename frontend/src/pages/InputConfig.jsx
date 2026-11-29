import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import CodeEditor from '../components/ui/CodeEditor';
import { FileCode, Plus, Save, ArrowRight, Layers, CheckCircle2, Shield } from 'lucide-react';

export default function InputConfig() {
  const { functions, setFunctions, selectedFunction, setSelectedFunction, navigateToWorkflowStep, addToast } = useApp();

  const [funcName, setFuncName] = useState(selectedFunction?.name || 'NewServerlessFunction');
  const [runtime, setRuntime] = useState(selectedFunction?.runtime || 'nodejs18.x');
  const [triggerType, setTriggerType] = useState(selectedFunction?.triggerType || 'HTTP');
  const [memory, setMemory] = useState(selectedFunction?.memory || 256);
  const [timeout, setTimeoutVal] = useState(selectedFunction?.timeout || 3000);
  const [code, setCode] = useState(selectedFunction?.code || `exports.handler = async (event, context) => {\n  console.log("Local event received:", event);\n  return {\n    statusCode: 200,\n    body: JSON.stringify({ message: "Hello from local serverless environment!", event })\n  };\n};`);
  const [envVarsText, setEnvVarsText] = useState(JSON.stringify(selectedFunction?.envVars || { PORT: '5432', STAGE: 'dev' }, null, 2));

  const handleSelectFunction = (fn) => {
    setSelectedFunction(fn);
    setFuncName(fn.name);
    setRuntime(fn.runtime);
    setTriggerType(fn.triggerType);
    setMemory(fn.memory);
    setTimeoutVal(fn.timeout);
    setCode(fn.code);
    setEnvVarsText(JSON.stringify(fn.envVars || {}, null, 2));
  };

  const handleSaveFunction = () => {
    if (!funcName.trim()) {
      addToast('Validation Error', 'Function name cannot be empty.', 'error');
      return;
    }

    let parsedEnv = {};
    try {
      if (envVarsText.trim()) parsedEnv = JSON.parse(envVarsText);
    } catch (e) {
      addToast('JSON Syntax Error', 'Environment variables must be valid JSON.', 'error');
      return;
    }

    const newFunc = {
      id: selectedFunction ? selectedFunction.id : 'func-' + Date.now(),
      name: funcName,
      runtime,
      triggerType,
      memory: Number(memory),
      timeout: Number(timeout),
      code,
      envVars: parsedEnv
    };

    if (functions.some(f => f.id === newFunc.id)) {
      setFunctions(functions.map(f => f.id === newFunc.id ? newFunc : f));
    } else {
      setFunctions([...functions, newFunc]);
    }

    setSelectedFunction(newFunc);
    addToast('Function Configured', `Serverless function "${funcName}" updated.`, 'success');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 1 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <FileCode className="w-6 h-6 text-cyan-400" />
            <span>COLLECT INPUTS & FUNCTION CONFIGURATION</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Configure serverless source code, runtime, trigger source, and environment variables</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              const blank = {
                id: 'func-' + Date.now(),
                name: 'CustomHandler' + Math.floor(Math.random()*100),
                runtime: 'nodejs18.x',
                triggerType: 'HTTP',
                memory: 256,
                timeout: 3000,
                code: `exports.handler = async (event, context) => {\n  return { status: 200, message: "OK" };\n};`,
                envVars: {}
              };
              handleSelectFunction(blank);
            }}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Function</span>
          </button>

          <button
            onClick={() => {
              handleSaveFunction();
              navigateToWorkflowStep(2);
            }}
            className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <span>Save & Continue to Step 2</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Left Preset Function Selector + Form, Right Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Function Presets & Configuration Form */}
        <div className="lg:col-span-4 space-y-6">
          {/* Preset Selector */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-3">
            <h3 className="text-xs font-bold font-mono text-slate-300 uppercase tracking-wider">Select Existing Function Preset</h3>
            <div className="space-y-1.5">
              {functions.map(fn => (
                <button
                  key={fn.id}
                  onClick={() => handleSelectFunction(fn)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs font-mono transition-all flex items-center justify-between border ${
                    selectedFunction?.id === fn.id
                      ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 shadow'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span className="font-semibold truncate">{fn.name}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px]">{fn.triggerType}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Function Configuration Form */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/60 space-y-4">
            <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
              Function Parameters
            </h3>

            {/* Function Name */}
            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400">Function Name *</label>
              <input
                type="text"
                value={funcName}
                onChange={(e) => setFuncName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
              />
            </div>

            {/* Runtime & Trigger Source */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400">Runtime</label>
                <select
                  value={runtime}
                  onChange={(e) => setRuntime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
                >
                  <option value="nodejs18.x">Node.js 18.x</option>
                  <option value="nodejs20.x">Node.js 20.x</option>
                  <option value="python3.11">Python 3.11 (Simulated)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400">Event Source</label>
                <select
                  value={triggerType}
                  onChange={(e) => setTriggerType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-cyan-400 font-mono font-bold outline-none focus:border-cyan-500"
                >
                  <option value="HTTP">HTTP Gateway</option>
                  <option value="Queue">Queue (SQS)</option>
                  <option value="Storage">Storage (S3)</option>
                  <option value="Scheduled">Scheduled (Cron)</option>
                </select>
              </div>
            </div>

            {/* Memory & Timeout */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400">Memory (MB)</label>
                <input
                  type="number"
                  step="128"
                  value={memory}
                  onChange={(e) => setMemory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-slate-400">Timeout (ms)</label>
                <input
                  type="number"
                  step="500"
                  value={timeout}
                  onChange={(e) => setTimeoutVal(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Environment Variables JSON */}
            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400">Environment Variables (JSON)</label>
              <textarea
                value={envVarsText}
                onChange={(e) => setEnvVarsText(e.target.value)}
                rows={3}
                spellCheck={false}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-emerald-400 font-mono outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            <button
              onClick={handleSaveFunction}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs font-semibold rounded-lg border border-slate-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Update Function Config</span>
            </button>
          </div>
        </div>

        {/* Right 8 Cols: Code Editor */}
        <div className="lg:col-span-8 h-[550px]">
          <CodeEditor
            value={code}
            onChange={setCode}
            title={`Source Code Editor: ${funcName}.js`}
          />
        </div>
      </div>
    </div>
  );
}
