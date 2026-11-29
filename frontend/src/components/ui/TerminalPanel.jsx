import React, { useState } from 'react';
import { Terminal, Copy, Trash2, Search, Check } from 'lucide-react';

export default function TerminalPanel({ logs = [], title = 'Execution Console Output' }) {
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredLogs = logs.filter(log => log.toLowerCase().includes(filter.toLowerCase()));

  const handleCopy = () => {
    navigator.clipboard.writeText(logs.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#070a11] overflow-hidden flex flex-col h-full shadow-2xl font-mono">
      {/* Terminal Bar */}
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1.5 mr-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
          </div>
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-slate-300">{title}</span>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          {/* Search */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-slate-500 absolute left-2" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded pl-7 pr-2 py-0.5 text-[11px] text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={handleCopy}
            className="p-1 px-2 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 text-[11px] flex items-center space-x-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy</span>
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-1 text-xs leading-relaxed min-h-[220px]">
        {filteredLogs.length === 0 ? (
          <div className="text-slate-600 italic py-6 text-center">No logs generated yet. Trigger execution to view output.</div>
        ) : (
          filteredLogs.map((log, idx) => {
            const isError = log.includes('[ERROR]') || log.includes('[FATAL]') || log.includes('FAILED');
            const isWarn = log.includes('[WARN]') || log.includes('[RETRY]');
            const isSuccess = log.includes('[SUCCESS]') || log.includes('COMPLETED');
            const isLog = log.includes('[LOG');

            return (
              <div
                key={idx}
                className={`font-mono flex items-start space-x-2 text-[11px] ${
                  isError
                    ? 'text-rose-400 bg-rose-950/20 p-1 rounded border-l-2 border-rose-500'
                    : isWarn
                    ? 'text-amber-300 bg-amber-950/20 p-1 rounded border-l-2 border-amber-500'
                    : isSuccess
                    ? 'text-emerald-400 font-semibold'
                    : isLog
                    ? 'text-cyan-300'
                    : 'text-slate-300'
                }`}
              >
                <span className="text-slate-600 select-none text-[10px] w-6 shrink-0">{idx + 1}</span>
                <span className="break-all">{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
