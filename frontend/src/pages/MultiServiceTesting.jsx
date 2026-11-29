import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ServiceGraph from '../components/visualization/ServiceGraph';
import { runMultiServiceCascade } from '../services/localSimulator';
import { Network, Plus, Play, Trash2, ArrowRight, Server, RefreshCw } from 'lucide-react';

export default function MultiServiceTesting() {
  const { services, setServices, functions, events, recordExecution, navigateToWorkflowStep, addToast } = useApp();

  const [serviceStatuses, setServiceStatuses] = useState({});
  const [isRunningCascade, setIsRunningCascade] = useState(false);

  // New service form state
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvType, setNewSrvType] = useState('SQS Queue');
  const [selectedFuncId, setSelectedFuncId] = useState(functions[0]?.id || '');

  const handleAddService = () => {
    if (!newSrvName.trim()) {
      addToast('Validation Warning', 'Service name is required.', 'error');
      return;
    }

    const newSrv = {
      id: 'srv-' + Date.now(),
      name: newSrvName,
      type: newSrvType,
      functionId: selectedFuncId || functions[0]?.id,
      status: 'Stopped',
      dependsOn: services.length > 0 ? [services[services.length - 1].id] : [],
      nextServices: []
    };

    setServices([...services, newSrv]);
    setNewSrvName('');
    addToast('Service Added', `Added ${newSrv.name} to multi-service topology.`, 'success');
  };

  const handleDeleteService = (id) => {
    setServices(services.filter(s => s.id !== id));
    addToast('Service Removed', 'Service removed from topology graph.', 'info');
  };

  const handleTriggerSingleService = async (serviceId) => {
    setServiceStatuses(prev => ({ ...prev, [serviceId]: 'Running' }));
    const srv = services.find(s => s.id === serviceId);

    setTimeout(() => {
      setServiceStatuses(prev => ({ ...prev, [serviceId]: 'Stopped' }));
      addToast('Service Triggered', `Triggered ${srv?.name || 'Service'} cleanly.`, 'success');
    }, 1000);
  };

  const handleRunFullCascade = async () => {
    if (services.length === 0) {
      addToast('No Services', 'Add at least one service to run cascade test.', 'error');
      return;
    }

    setIsRunningCascade(true);

    try {
      const cascadeResults = await runMultiServiceCascade(
        services,
        functions,
        events,
        ({ serviceId, status, message }) => {
          setServiceStatuses(prev => ({ ...prev, [serviceId]: status }));
        }
      );

      cascadeResults.forEach(item => {
        recordExecution(item.result);
      });

      addToast('Cascade Test Complete', `Executed ${cascadeResults.length} services sequentially.`, 'success');
    } catch (e) {
      addToast('Cascade Failure', e.message, 'error');
    } finally {
      setIsRunningCascade(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 6 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <Network className="w-6 h-6 text-cyan-400" />
            <span>MULTI-SERVICE TOPOLOGY & MESH TESTING</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Configure service dependencies (Service A → Service B → Service C) and test service-to-service communication</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunFullCascade}
            disabled={isRunningCascade}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs rounded-lg shadow-xl shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            {isRunningCascade ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isRunningCascade ? 'Running Service Mesh Cascade...' : 'Test Full Service Mesh Cascade'}</span>
          </button>

          <button
            onClick={() => navigateToWorkflowStep(7)}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center space-x-2 transition-all"
          >
            <span>Step 7: Collect Results</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Visual Service Mesh Topology Graph */}
      <ServiceGraph
        services={services}
        onTriggerService={handleTriggerSingleService}
        onDeleteService={handleDeleteService}
        serviceStatuses={serviceStatuses}
      />

      {/* Service Creator & Management Panel */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4">
        <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider">Add New Micro-Service to Topology</h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-400">Service Name</label>
            <input
              type="text"
              placeholder="e.g. PaymentGatewayService"
              value={newSrvName}
              onChange={(e) => setNewSrvName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-400">Service Type</label>
            <select
              value={newSrvType}
              onChange={(e) => setNewSrvType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono outline-none focus:border-cyan-500"
            >
              <option value="HTTP Gateway">HTTP Gateway</option>
              <option value="SQS Queue">SQS Queue Worker</option>
              <option value="S3 Event Processor">S3 Event Processor</option>
              <option value="EventBridge Dispatcher">EventBridge Dispatcher</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-slate-400">Target Handler Code</label>
            <select
              value={selectedFuncId}
              onChange={(e) => setSelectedFuncId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-cyan-400 font-mono outline-none focus:border-cyan-500"
            >
              {functions.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleAddService}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-mono text-xs font-semibold rounded-lg border border-slate-700 flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Service Node</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
