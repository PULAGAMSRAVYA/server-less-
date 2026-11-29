import React from 'react';
import { ArrowRight, Server, Play, Trash2, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function ServiceGraph({ services, onTriggerService, onDeleteService, serviceStatuses = {} }) {
  return (
    <div className="w-full rounded-2xl border border-slate-800 bg-[#070a11] p-6 shadow-2xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center space-x-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <span>Multi-Service Workflow Graph Topology</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Visual representation of local micro-services & event dependencies</p>
        </div>

        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300">Running</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
            <span className="text-slate-300">Stopped</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
            <span className="text-slate-300">Failed</span>
          </div>
        </div>
      </div>

      {/* Node Flow Representation */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-4 py-8 overflow-x-auto">
        {services.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No services configured. Click "Add Service" to build a multi-service cascade pipeline.
          </div>
        ) : (
          services.map((service, index) => {
            const currentStatus = serviceStatuses[service.id] || service.status || 'Stopped';
            const isRunning = currentStatus === 'Running';
            const isFailed = currentStatus === 'Failed';

            return (
              <React.Fragment key={service.id}>
                {/* Service Node Box */}
                <div className={`relative min-w-[200px] p-4 rounded-xl border transition-all duration-300 ${
                  isRunning
                    ? 'bg-gradient-to-b from-cyan-950/80 to-slate-900 border-cyan-500/60 shadow-lg shadow-cyan-500/10 scale-105'
                    : isFailed
                    ? 'bg-gradient-to-b from-rose-950/80 to-slate-900 border-rose-500/60 shadow-lg shadow-rose-500/10'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                      Step {index + 1}
                    </span>
                    <button
                      onClick={() => onDeleteService(service.id)}
                      className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-3">
                    <h4 className="text-xs font-bold text-slate-100">{service.name}</h4>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">{service.type}</p>
                  </div>

                  {/* Status pill */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] font-mono">
                    <div className="flex items-center space-x-1.5">
                      <span className={`w-2 h-2 rounded-full ${
                        isRunning ? 'bg-emerald-400 animate-pulse' : isFailed ? 'bg-rose-500' : 'bg-slate-500'
                      }`}></span>
                      <span className={isRunning ? 'text-emerald-400' : isFailed ? 'text-rose-400' : 'text-slate-400'}>
                        {currentStatus}
                      </span>
                    </div>

                    <button
                      onClick={() => onTriggerService(service.id)}
                      className="px-2 py-0.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-[10px] flex items-center space-x-1 transition-all"
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>Trigger</span>
                    </button>
                  </div>
                </div>

                {/* Arrow Connector */}
                {index < services.length - 1 && (
                  <div className="flex flex-col items-center my-2 md:my-0">
                    <ArrowRight className="w-6 h-6 text-cyan-500 animate-pulse hidden md:block" />
                    <span className="text-[9px] font-mono text-slate-500 mt-1">Event Payload</span>
                  </div>
                )}
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
}
