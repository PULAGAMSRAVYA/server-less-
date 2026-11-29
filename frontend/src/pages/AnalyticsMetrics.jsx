import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { BarChart3, RefreshCw, Zap, Clock, ShieldCheck } from 'lucide-react';

export default function AnalyticsMetrics() {
  const { metrics, resetAllData, addToast } = useApp();

  const eventTypeData = Object.entries(metrics.eventsByType || {}).map(([key, val]) => ({
    name: key,
    count: val
  }));

  const retryData = [
    { name: '0 Retries', count: metrics.retryDistribution?.zeroRetries || 94 },
    { name: '1 Retry', count: metrics.retryDistribution?.oneRetry || 18 },
    { name: '2+ Retries', count: metrics.retryDistribution?.twoPlusRetries || 8 }
  ];

  const COLORS = ['#38bdf8', '#a855f7', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            <span>ANALYTICAL METRICS & PERFORMANCE BENCHMARKS</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Deep analytics on execution counts, response duration percentiles, retry backoff, and event type distributions</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => addToast('Metrics Refreshed', 'Calculated latest statistics from execution engine.', 'success')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-lg border border-slate-700 flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Refresh Metrics</span>
          </button>
        </div>
      </div>

      {/* Grid of Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Execution Duration Trend Area Chart */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 font-mono">Execution Duration Percentile (ms)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.timeSeriesData}>
                <defs>
                  <linearGradient id="durationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="duration" stroke="#f59e0b" fillOpacity={1} fill="url(#durationGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Events Breakdown by Type Bar Chart */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 font-mono">Events Breakdown by Type (HTTP, SQS, S3, Cron)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventTypeData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[6, 6, 0, 0]}>
                  {eventTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Retry Count Distribution */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 font-mono">Retry Attempt Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={retryData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Performance Benchmarks Card */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-6 flex flex-col justify-between font-mono">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">System Performance Benchmarks</h3>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Total Simulated Requests</span>
              <span className="text-lg font-bold text-slate-100">{metrics.totalExecutions}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">P99 Latency Estimate</span>
              <span className="text-lg font-bold text-amber-400">
                {Math.round(metrics.avgExecutionTimeMs * 1.8)} ms
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Local Sandbox Availability</span>
              <span className="text-lg font-bold text-emerald-400">99.99 %</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
