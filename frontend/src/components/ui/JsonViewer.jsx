import React, { useState } from 'react';
import { validateJson, cleanJsonPayload } from '../../utils/validators';
import { CheckCircle2, AlertTriangle, Sparkles, RefreshCw, FileCheck } from 'lucide-react';

export default function JsonViewer({ value, onChange, title = 'JSON Payload Viewer' }) {
  const [validation, setValidation] = useState(() => validateJson(value));

  const handleChange = (newVal) => {
    onChange(newVal);
    setValidation(validateJson(newVal));
  };

  const handleFormat = () => {
    const res = validateJson(value);
    if (res.isValid) {
      onChange(res.formatted);
      setValidation(res);
    }
  };

  const handleClean = () => {
    const res = validateJson(value);
    if (res.isValid) {
      const cleaned = cleanJsonPayload(res.parsed);
      const cleanedString = JSON.stringify(cleaned, null, 2);
      onChange(cleanedString);
      setValidation(validateJson(cleanedString));
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b0f19] overflow-hidden flex flex-col h-full shadow-lg">
      {/* Header with actions */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono font-medium text-slate-300">{title}</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleFormat}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono rounded flex items-center space-x-1 transition-colors"
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>Format JSON</span>
          </button>
          <button
            onClick={handleClean}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono rounded flex items-center space-x-1 transition-colors"
          >
            <RefreshCw className="w-3 h-3 text-amber-400" />
            <span>Clean Data</span>
          </button>
        </div>
      </div>

      {/* Validation status bar */}
      <div className={`px-4 py-1.5 text-xs font-mono border-b flex items-center space-x-2 ${
        validation.isValid
          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
          : 'bg-rose-950/40 border-rose-500/30 text-rose-400'
      }`}>
        {validation.isValid ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Valid JSON Syntax</span>
          </>
        ) : (
          <>
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="truncate">{validation.error}</span>
          </>
        )}
      </div>

      {/* Code Textarea */}
      <div className="flex-1 bg-[#070a11] relative p-3">
        <textarea
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          spellCheck={false}
          className="w-full h-full min-h-[220px] bg-transparent text-cyan-300 font-mono text-xs outline-none leading-relaxed resize-none"
        />
      </div>
    </div>
  );
}
