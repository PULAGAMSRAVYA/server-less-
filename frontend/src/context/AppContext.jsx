import React, { createContext, useContext, useState, useEffect } from 'react';
import { SAMPLE_FUNCTIONS, SAMPLE_EVENTS, SAMPLE_SERVICES, SAMPLE_EXECUTIONS, INITIAL_METRICS } from '../utils/demoData';
import { checkBackendHealth, api } from '../services/api';

const AppContext = createContext();

export const WORKFLOW_STEPS = [
  { id: 1, name: 'Collect Inputs', page: 'input', description: 'Upload function code, runtime, and env vars' },
  { id: 2, name: 'Prepare Dataset', page: 'dataset', description: 'Validate, format, and clean event payload' },
  { id: 3, name: 'Event Generation', page: 'generator', description: 'Select HTTP, Queue, Storage, or Scheduled event' },
  { id: 4, name: 'Event Simulation', page: 'simulator', description: 'Configure delays, retries, failure & timeouts' },
  { id: 5, name: 'Local Execution', page: 'local-exec', description: 'Run serverless code in local sandbox runner' },
  { id: 6, name: 'Multi-Service Testing', page: 'multi-service', description: 'Test service-to-service visual topology' },
  { id: 7, name: 'Collect Results', page: 'results', description: 'Inspect logs, status, and duration breakdown' },
  { id: 8, name: 'Dashboard / UI', page: 'dashboard', description: 'Monitor live stream and performance metrics' },
];

export function AppProvider({ children }) {
  // Navigation & Workflow state
  const [activePage, setActivePage] = useState('landing');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([1]);
  const [isDemoMode, setIsDemoMode] = useState(true);

  // Core domain data
  const [functions, setFunctions] = useState(SAMPLE_FUNCTIONS);
  const [selectedFunction, setSelectedFunction] = useState(SAMPLE_FUNCTIONS[0]);
  
  const [events, setEvents] = useState(SAMPLE_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState(SAMPLE_EVENTS[0]);
  
  const [services, setServices] = useState(SAMPLE_SERVICES);
  const [executions, setExecutions] = useState(SAMPLE_EXECUTIONS);
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  
  const [liveEventStream, setLiveEventStream] = useState([
    { id: 'st-1', timestamp: new Date(Date.now() - 4000).toLocaleTimeString(), text: 'HTTP event received (/api/v1/users/register)', type: 'HTTP' },
    { id: 'st-2', timestamp: new Date(Date.now() - 3000).toLocaleTimeString(), text: 'UserRegistrationHandler function triggered', type: 'INFO' },
    { id: 'st-3', timestamp: new Date(Date.now() - 2000).toLocaleTimeString(), text: 'Execution completed cleanly (114ms)', type: 'SUCCESS' },
    { id: 'st-4', timestamp: new Date(Date.now() - 1000).toLocaleTimeString(), text: 'Result recorded to local database', type: 'INFO' }
  ]);

  // System & Toast state
  const [backendStatus, setBackendStatus] = useState({ online: false, dbType: 'standalone-browser', message: 'Checking...' });
  const [toasts, setToasts] = useState([]);

  // Check backend server connection on mount
  useEffect(() => {
    async function verifyBackend() {
      const status = await checkBackendHealth();
      setBackendStatus(status);
      if (status.online) {
        try {
          const backendFuncs = await api.getFunctions();
          if (backendFuncs && backendFuncs.length > 0) setFunctions(backendFuncs);
          const backendEvents = await api.getEvents();
          if (backendEvents && backendEvents.length > 0) setEvents(backendEvents);
        } catch (e) {
          // Backend API error fallback
        }
      }
    }
    verifyBackend();
  }, []);

  const addToast = (title, message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const addLiveStream = (text, type = 'INFO') => {
    setLiveEventStream(prev => [
      { id: Date.now() + Math.random(), timestamp: new Date().toLocaleTimeString(), text, type },
      ...prev.slice(0, 49)
    ]);
  };

  const navigateToWorkflowStep = (stepId) => {
    const step = WORKFLOW_STEPS.find(s => s.id === stepId);
    if (step) {
      setActiveWorkflowStep(step.id);
      setActivePage(step.page);
      if (!completedSteps.includes(step.id)) {
        setCompletedSteps(prev => [...prev, step.id]);
      }
    }
  };

  const recordExecution = (executionResult) => {
    setExecutions(prev => [executionResult, ...prev]);
    
    // Recalculate metrics
    setMetrics(prev => {
      const total = prev.totalExecutions + 1;
      const isSuccess = executionResult.status === 'SUCCESS';
      const successCount = prev.successfulExecutions + (isSuccess ? 1 : 0);
      const failedCount = prev.failedExecutions + (isSuccess ? 0 : 1);
      const newAvgDuration = Math.round((prev.avgExecutionTimeMs * prev.totalExecutions + executionResult.duration) / total);
      
      const evtType = executionResult.eventType || 'HTTP';
      const eventsByType = { ...prev.eventsByType, [evtType]: (prev.eventsByType[evtType] || 0) + 1 };

      return {
        ...prev,
        totalExecutions: total,
        successfulExecutions: successCount,
        failedExecutions: failedCount,
        avgExecutionTimeMs: newAvgDuration,
        eventsByType
      };
    });

    addLiveStream(`Execution ${executionResult.id} (${executionResult.functionName}): ${executionResult.status} in ${executionResult.duration}ms`, executionResult.status);
    
    if (backendStatus.online) {
      api.createExecution(executionResult).catch(() => {});
    }
  };

  const resetAllData = () => {
    setFunctions(SAMPLE_FUNCTIONS);
    setSelectedFunction(SAMPLE_FUNCTIONS[0]);
    setEvents(SAMPLE_EVENTS);
    setSelectedEvent(SAMPLE_EVENTS[0]);
    setServices(SAMPLE_SERVICES);
    setExecutions(SAMPLE_EXECUTIONS);
    setMetrics(INITIAL_METRICS);
    setCompletedSteps([1]);
    setActiveWorkflowStep(1);
    addToast('Data Reset', 'Demo dataset has been reloaded cleanly.', 'success');
  };

  const value = {
    activePage,
    setActivePage,
    activeWorkflowStep,
    setActiveWorkflowStep,
    completedSteps,
    setCompletedSteps,
    navigateToWorkflowStep,
    isDemoMode,
    setIsDemoMode,
    functions,
    setFunctions,
    selectedFunction,
    setSelectedFunction,
    events,
    setEvents,
    selectedEvent,
    setSelectedEvent,
    services,
    setServices,
    executions,
    setExecutions,
    metrics,
    setMetrics,
    liveEventStream,
    addLiveStream,
    recordExecution,
    resetAllData,
    backendStatus,
    toasts,
    addToast
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
