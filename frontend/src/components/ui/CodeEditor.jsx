import React, { useState } from 'react';
import { Copy, Check, Code2, RotateCcw } from 'lucide-react';

export default function CodeEditor({ value, onChange, title = 'Serverless Function Handler (Node.js 18.x)', readOnly = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineCount = value.split('\n').length;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b0f19] overflow-hidden shadow-xl flex flex-col h-full">
      {/* Editor Header */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Code2 className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono font-medium text-slate-300">{title}</span>
        </div>
        <div className="flex items-center space-x-2 font-mono text-[11px] text-slate-500">
          <span>{lineCount} lines</span>
          <button
            onClick={handleCopy}
            className="p-1 px-2 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors flex items-center space-x-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 flex relative font-mono text-xs overflow-auto min-h-[260px] bg-[#070a11]">
        {/* Line Numbers */}
        <div className="py-3 px-3 text-slate-600 select-none text-right bg-[#090d16] border-r border-slate-800/80 min-w-[40px]">
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          readOnly={readOnly}
          spellCheck={false}
          className="flex-1 p-3 bg-transparent text-slate-200 resize-none outline-none font-mono text-xs leading-relaxed whitespace-pre font-normal tracking-wide"
        />
      </div>
    </div>
  );
}
