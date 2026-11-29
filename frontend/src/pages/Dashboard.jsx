import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  Activity, CheckCircle2, XCircle, Clock, Server, Play, Zap, ArrowUpRight, RefreshCw 
} from 'lucide-react';

export default function Dashboard() {
  const { metrics, executions, liveEventStream, setActivePage, navigateToWorkflowStep } = useApp();

  const pieData = [
    { name: 'Successful', value: metrics.successfulExecutions, color: '#10b981' },
    { name: 'Failed', value: metrics.failedExecutions, color: '#f43f5e' }
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <Activity className="w-6 h-6 text-cyan-400" />
            <span>SERVERLESS LOCAL SIMULATION DASHBOARD</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Real-time local event simulation monitoring & benchmarking</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigateToWorkflowStep(4)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Simulate New Event</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Executions */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Total Executions</p>
            <h3 className="text-3xl font-extrabold text-slate-100 mt-1 font-mono">{metrics.totalExecutions}</h3>
            <p className="text-[11px] text-cyan-400 mt-1 flex items-center font-mono">
              <Zap className="w-3 h-3 mr-1" /> Faithful local runs
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Successful Executions */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Successful</p>
            <h3 className="text-3xl font-extrabold text-emerald-400 mt-1 font-mono">{metrics.successfulExecutions}</h3>
            <p className="text-[11px] text-emerald-400/80 mt-1 font-mono">
              {((metrics.successfulExecutions / (metrics.totalExecutions || 1)) * 100).toFixed(1)}% success rate
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Failed Executions */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Failed / Retry</p>
            <h3 className="text-3xl font-extrabold text-rose-400 mt-1 font-mono">{metrics.failedExecutions}</h3>
            <p className="text-[11px] text-rose-400/80 mt-1 font-mono">Caught in local runner</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Average Execution Time & Active Services */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Avg Duration / Active</p>
            <div className="flex items-baseline space-x-2 mt-1">
              <h3 className="text-3xl font-extrabold text-amber-400 font-mono">{metrics.avgExecutionTimeMs}</h3>
              <span className="text-xs font-mono text-slate-400">ms</span>
            </div>
            <p className="text-[11px] text-indigo-400 mt-1 font-mono flex items-center">
              <Server className="w-3 h-3 mr-1" /> {metrics.activeServices} Active Services
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts & Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Time-Series Line Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 font-mono">Execution Count & Duration Trend</h3>
            <span className="text-xs text-slate-500 font-mono">Last 6 Hours</span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.timeSeriesData}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="total" stroke="#38bdf8" strokeWidth={2} name="Total Executions" />
                <Line type="monotone" dataKey="duration" stroke="#f59e0b" strokeWidth={2} name="Avg Duration (ms)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Success vs Failure Donut Chart */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-100 font-mono">Success vs Failure Breakdown</h3>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center space-x-6 text-xs font-mono">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-300">Success ({metrics.successfulExecutions})</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-rose-500"></span>
              <span className="text-slate-300">Failed ({metrics.failedExecutions})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Bottom Section: Recent Executions & Live Event Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Executions Table */}
        <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">Recent Executions</h3>
            <button
              onClick={() => setActivePage('results')}
              className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 font-mono"
            >
              <span>View All ({executions.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Function</th>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {executions.slice(0, 5).map((exec) => {
                  const isSuccess = exec.status === 'SUCCESS';
                  return (
                    <tr key={exec.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-200">{exec.functionName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px]">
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
                      <td className="py-3 px-4 text-right text-slate-400 font-mono">{exec.duration} ms</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Event Stream Terminal */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-[#070a11] space-y-4 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-slate-100 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>LIVE EVENT STREAM</span>
            </h3>
            <span className="text-[10px] text-slate-500">Real-time feed</span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-[260px] text-xs">
            {liveEventStream.map((item) => (
              <div key={item.id} className="p-2 rounded bg-slate-900/80 border border-slate-800 text-[11px] space-y-0.5">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{item.timestamp}</span>
                  <span className="text-cyan-400 font-bold">{item.type}</span>
                </div>
                <p className="text-slate-300 font-sans">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
