import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import JsonViewer from '../components/ui/JsonViewer';
import { validateJson, checkRequiredFields, cleanJsonPayload } from '../utils/validators';
import { CheckSquare, AlertCircle, CheckCircle2, Sparkles, RefreshCw, ArrowRight, ShieldCheck } from 'lucide-react';

export default function DatasetPrep() {
  const { selectedEvent, setSelectedEvent, selectedFunction, navigateToWorkflowStep, addToast } = useApp();

  const [jsonText, setJsonText] = useState(() => JSON.stringify(selectedEvent?.payload || {}, null, 2));
  const [validationResult, setValidationResult] = useState(() => validateJson(jsonText));
  const [schemaErrors, setSchemaErrors] = useState(() => {
    const res = validateJson(jsonText);
    return res.isValid ? checkRequiredFields(res.parsed, selectedFunction?.triggerType || 'HTTP') : [];
  });

  const handleValidate = () => {
    const res = validateJson(jsonText);
    setValidationResult(res);
    if (res.isValid) {
      const errors = checkRequiredFields(res.parsed, selectedFunction?.triggerType || 'HTTP');
      setSchemaErrors(errors);
      if (errors.length === 0) {
        addToast('Dataset Validated', 'JSON payload passed all syntax and field schema checks.', 'success');
      } else {
        addToast('Schema Warning', 'Payload parsed but is missing required event parameters.', 'error');
      }
    } else {
      setSchemaErrors([]);
      addToast('Syntax Error', 'Invalid JSON payload formatting.', 'error');
    }
  };

  const handleFormat = () => {
    const res = validateJson(jsonText);
    if (res.isValid) {
      setJsonText(res.formatted);
      setValidationResult(res);
    } else {
      addToast('Format Failed', 'Cannot format invalid JSON syntax.', 'error');
    }
  };

  const handleClean = () => {
    const res = validateJson(jsonText);
    if (res.isValid) {
      const cleaned = cleanJsonPayload(res.parsed);
      const cleanedStr = JSON.stringify(cleaned, null, 2);
      setJsonText(cleanedStr);
      setValidationResult(validateJson(cleanedStr));
      addToast('Payload Cleaned', 'Removed empty fields and null values from dataset.', 'info');
    }
  };

  const handleContinue = () => {
    const res = validateJson(jsonText);
    if (!res.isValid) {
      addToast('Validation Error', 'Fix JSON syntax errors before continuing.', 'error');
      return;
    }
    // Save to active event payload
    if (selectedEvent) {
      setSelectedEvent({ ...selectedEvent, payload: res.parsed });
    }
    navigateToWorkflowStep(3);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 2 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <CheckSquare className="w-6 h-6 text-cyan-400" />
            <span>PREPARE DATASET & SCHEMA VALIDATION</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Clean, format, and validate event payload schema before event generation</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleValidate}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-lg border border-slate-700 flex items-center space-x-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Validate</span>
          </button>

          <button
            onClick={handleContinue}
            className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <span>Continue to Step 3</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Validation Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Syntax Check */}
        <div className={`p-4 rounded-xl border flex items-center space-x-3 ${
          validationResult.isValid ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/20 border-rose-500/40 text-rose-300'
        }`}>
          {validationResult.isValid ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
          <div>
            <h4 className="text-xs font-bold font-mono">JSON Syntax Validation</h4>
            <p className="text-[11px] mt-0.5">{validationResult.isValid ? 'Valid JSON structure' : validationResult.error}</p>
          </div>
        </div>

        {/* Event Field Schema Check */}
        <div className={`p-4 rounded-xl border flex items-center space-x-3 ${
          schemaErrors.length === 0 ? 'bg-cyan-950/20 border-cyan-500/40 text-cyan-300' : 'bg-amber-950/20 border-amber-500/40 text-amber-300'
        }`}>
          {schemaErrors.length === 0 ? <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />}
          <div>
            <h4 className="text-xs font-bold font-mono">Required Schema Parameters ({selectedFunction?.triggerType || 'HTTP'})</h4>
            <p className="text-[11px] mt-0.5">
              {schemaErrors.length === 0 ? 'All required parameters present' : `${schemaErrors.length} schema warnings detected`}
            </p>
          </div>
        </div>
      </div>

      {/* Display Schema Error List if any */}
      {schemaErrors.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2 text-xs font-mono">
          <h4 className="font-bold text-amber-400 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4" />
            <span>Missing Schema Fields:</span>
          </h4>
          <ul className="list-disc list-inside text-amber-200/90 space-y-1">
            {schemaErrors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      {/* JSON Viewer and Toolbar */}
      <div className="h-[480px]">
        <JsonViewer
          value={jsonText}
          onChange={setJsonText}
          title={`Dataset Preparation: Payload for ${selectedEvent?.name || 'Current Event'}`}
        />
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-xl">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleFormat}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded flex items-center space-x-1"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Format JSON</span>
          </button>
          <button
            onClick={handleClean}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Clean Data</span>
          </button>
        </div>

        <button
          onClick={handleContinue}
          className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-lg transition-all"
        >
          Confirm & Proceed to Event Generator
        </button>
      </div>
    </div>
  );
}
