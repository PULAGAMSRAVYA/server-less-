import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Home, 
  LayoutDashboard, 
  FileCode, 
  CheckSquare, 
  Zap, 
  PlayCircle, 
  Terminal, 
  Network, 
  FileText, 
  BarChart3, 
  Settings as SettingsIcon,
  ChevronRight
} from 'lucide-react';

export default function Sidebar() {
  const { activePage, setActivePage, functions, events, executions } = useApp();

  const navItems = [
    { id: 'landing', label: '1. Home / Landing', icon: Home, badge: null, group: 'Overview' },
    { id: 'dashboard', label: '2. Dashboard', icon: LayoutDashboard, badge: 'Live', group: 'Overview' },
    
    { id: 'input', label: '3. Input Config', icon: FileCode, badge: functions.length, group: 'Simulation Workflow' },
    { id: 'dataset', label: '4. Dataset Prep', icon: CheckSquare, badge: null, group: 'Simulation Workflow' },
    { id: 'generator', label: '5. Event Generator', icon: Zap, badge: events.length, group: 'Simulation Workflow' },
    { id: 'simulator', label: '6. Event Simulator', icon: PlayCircle, badge: 'Engine', group: 'Simulation Workflow' },
    { id: 'local-exec', label: '7. Local Execution', icon: Terminal, badge: 'Runner', group: 'Simulation Workflow' },
    { id: 'multi-service', label: '8. Multi-Service Test', icon: Network, badge: 'Mesh', group: 'Simulation Workflow' },

    { id: 'results', label: '9. Results & Logs', icon: FileText, badge: executions.length, group: 'Analytics & Admin' },
    { id: 'analytics', label: '10. Metrics & Charts', icon: BarChart3, badge: null, group: 'Analytics & Admin' },
    { id: 'settings', label: '11. System Settings', icon: SettingsIcon, badge: null, group: 'Analytics & Admin' }
  ];

  const groupedNav = navItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <aside className="w-64 border-r border-slate-800 bg-[#0b0f19] flex flex-col justify-between select-none">
      <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
        {Object.entries(groupedNav).map(([groupName, items]) => (
          <div key={groupName} className="space-y-1">
            <h3 className="px-3 text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
              {groupName}
            </h3>
            <div className="mt-1 space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-400 border border-cyan-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>
                    
                    {item.badge !== null && (
                      <span className={`px-1.5 py-0.5 text-[10px] font-mono rounded ${
                        isActive 
                          ? 'bg-cyan-500/20 text-cyan-300' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Capstone Badge Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/50">
        <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
          <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
            <span>Local Dev Runtime</span>
            <span className="text-emerald-400 font-bold">v1.0.0</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Faithful Event Simulator Engine</p>
        </div>
      </div>
    </aside>
  );
}
