import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import TerminalPanel from '../components/ui/TerminalPanel';
import { FileText, Search, Filter, Eye, ArrowRight, CheckCircle2, XCircle, Clock, RotateCcw, AlertTriangle, X } from 'lucide-react';

export default function ResultsLogs() {
  const { executions, navigateToWorkflowStep } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // All, SUCCESS, FAILED, RETRYING, TIMEOUT
  const [selectedExecModal, setSelectedExecModal] = useState(null);

  const filteredExecutions = executions.filter(exec => {
    const matchesSearch = exec.functionName.toLowerCase().includes(search.toLowerCase()) ||
                          exec.id.toLowerCase().includes(search.toLowerCase()) ||
                          exec.eventType.toLowerCase().includes(search.toLowerCase());
    
    if (statusFilter === 'All') return matchesSearch;
    if (statusFilter === 'Retried') return matchesSearch && exec.retryCount > 0;
    return matchesSearch && exec.status === statusFilter;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 7 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            <span>COLLECT RESULTS & LOGS ARCHIVE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Search, inspect, and filter historical simulation logs and function execution traces</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigateToWorkflowStep(8)}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <span>Proceed to Step 8: Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by function name, ID, or event type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <Filter className="w-3.5 h-3.5 text-slate-500 mr-1" />
          {['All', 'SUCCESS', 'FAILED', 'Retried', 'TIMEOUT'].map(filterOption => (
            <button
              key={filterOption}
              onClick={() => setStatusFilter(filterOption)}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                statusFilter === filterOption
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60 font-bold'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {filterOption}
            </button>
          ))}
        </div>
      </div>

      {/* Execution Results Data Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Execution ID</th>
                <th className="py-3 px-4">Function</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Retries</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-center">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredExecutions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 italic">
                    No execution records match current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredExecutions.map(exec => {
                  const isSuccess = exec.status === 'SUCCESS';
                  return (
                    <tr key={exec.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{exec.id}</td>
                      <td className="py-3 px-4 font-bold text-slate-200">{exec.functionName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 text-[10px]">
                          {exec.eventType}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isSuccess
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-950 text-rose-400 border border-rose-500/30'
                        }`}>
                          {exec.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-amber-400 font-semibold">{exec.duration} ms</td>
                      <td className="py-3 px-4 text-slate-400">{exec.retryCount || 0}</td>
                      <td className="py-3 px-4 text-slate-400 text-[10px]">{new Date(exec.startTime).toLocaleTimeString()}</td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => setSelectedExecModal(exec)}
                          className="p-1.5 bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white rounded transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Inspector Modal */}
      {selectedExecModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b0f19] border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-100 font-mono">
                  Execution Trace Inspector: {selectedExecModal.id}
                </h3>
                <p className="text-xs text-slate-400 font-mono">{selectedExecModal.functionName} ({selectedExecModal.eventType})</p>
              </div>
              <button
                onClick={() => setSelectedExecModal(null)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 font-mono text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <span className="text-[10px] text-slate-500 block">Status</span>
                  <span className="font-bold text-emerald-400">{selectedExecModal.status}</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <span className="text-[10px] text-slate-500 block">Duration</span>
                  <span className="font-bold text-amber-400">{selectedExecModal.duration} ms</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                  <span className="text-[10px] text-slate-500 block">Retries</span>
                  <span className="font-bold text-slate-300">{selectedExecModal.retryCount}</span>
                </div>
              </div>

              <div>
                <h4 className="text-slate-400 font-bold mb-1">Return Payload / Error</h4>
                <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-cyan-300 overflow-x-auto">
                  {JSON.stringify(selectedExecModal.output || { error: selectedExecModal.error }, null, 2)}
                </pre>
              </div>

              <div className="h-[220px]">
                <TerminalPanel logs={selectedExecModal.logs || []} title="Captured Execution Logs" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
