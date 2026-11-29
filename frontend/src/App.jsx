import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import WorkflowStepper from './components/layout/WorkflowStepper';
import ToastContainer from './components/ui/ToastContainer';

// Import all 11 Pages
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import InputConfig from './pages/InputConfig';
import DatasetPrep from './pages/DatasetPrep';
import EventGenerator from './pages/EventGenerator';
import EventSimulator from './pages/EventSimulator';
import LocalExecution from './pages/LocalExecution';
import MultiServiceTesting from './pages/MultiServiceTesting';
import ResultsLogs from './pages/ResultsLogs';
import AnalyticsMetrics from './pages/AnalyticsMetrics';
import Settings from './pages/Settings';

function MainContent() {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'landing': return <Landing />;
      case 'dashboard': return <Dashboard />;
      case 'input': return <InputConfig />;
      case 'dataset': return <DatasetPrep />;
      case 'generator': return <EventGenerator />;
      case 'simulator': return <EventSimulator />;
      case 'local-exec': return <LocalExecution />;
      case 'multi-service': return <MultiServiceTesting />;
      case 'results': return <ResultsLogs />;
      case 'analytics': return <AnalyticsMetrics />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100 font-sans">
      <Header />
      <WorkflowStepper />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-8rem)]">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
