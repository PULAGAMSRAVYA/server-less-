import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import JsonViewer from '../components/ui/JsonViewer';
import { Zap, Globe, Inbox, HardDrive, Calendar, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function EventGenerator() {
  const { events, setEvents, selectedEvent, setSelectedEvent, navigateToWorkflowStep, addToast } = useApp();

  const [selectedType, setSelectedType] = useState('HTTP');
  const [generatedPayload, setGeneratedPayload] = useState(() => JSON.stringify(selectedEvent?.payload || {}, null, 2));

  const templates = {
    HTTP: {
      method: "POST",
      path: "/api/v1/orders",
      headers: {
        "content-type": "application/json",
        "authorization": "Bearer dev-sample-jwt-token"
      },
      queryParams: { format: "json" },
      body: {
        userId: "usr_alex_991",
        itemSku: "CAP-CS-2026",
        amount: 299.99
      }
    },
    Queue: {
      messageId: "msg-" + Math.random().toString(36).substring(2, 10),
      receiptHandle: "rcpt-handle-sqs-local-1029",
      attributes: { ApproximateReceiveCount: "1", SentTimestamp: Date.now().toString() },
      body: {
        orderId: "ORD-LOCAL-" + Math.floor(Math.random()*10000),
        status: "PAYMENT_CONFIRMED",
        amount: 89.50
      },
      timestamp: new Date().toISOString()
    },
    Storage: {
      eventVersion: "2.1",
      eventSource: "aws:s3",
      eventType: "ObjectCreated:Put",
      bucket: "capstone-local-bucket",
      object: "uploads/project-report-final.pdf",
      sizeBytes: 1542000,
      timestamp: new Date().toISOString()
    },
    Scheduled: {
      schedule: "cron(0/15 * * * ? *)",
      detailType: "Scheduled Event",
      source: "aws.events",
      time: new Date().toISOString(),
      timestamp: new Date().toISOString()
    }
  };

  const handleGenerateType = (type) => {
    setSelectedType(type);
    const template = templates[type];
    const formatted = JSON.stringify(template, null, 2);
    setGeneratedPayload(formatted);

    const newEvt = {
      id: 'evt-' + Date.now(),
      name: `${type} Event Payload (${new Date().toLocaleTimeString()})`,
      type,
      payload: template
    };

    setSelectedEvent(newEvt);
    setEvents([newEvt, ...events]);
    addToast('Event Payload Generated', `Generated realistic ${type} event payload.`, 'success');
  };

  const handleProceed = () => {
    try {
      const parsed = JSON.parse(generatedPayload);
      if (selectedEvent) {
        setSelectedEvent({ ...selectedEvent, type: selectedType, payload: parsed });
      }
      navigateToWorkflowStep(4);
    } catch (e) {
      addToast('JSON Error', 'Invalid JSON payload. Please fix formatting before continuing.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 font-mono text-xs mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>STEP 3 OF 8 WORKFLOW PIPELINE</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <Zap className="w-6 h-6 text-cyan-400" />
            <span>REALISTIC EVENT GENERATOR MODULE</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">Select event source and generate realistic event payload structure</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleProceed}
            className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-cyan-500/20 flex items-center space-x-2 transition-all active:scale-95"
          >
            <span>Proceed to Step 4: Event Simulator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Supported Event Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { type: 'HTTP', label: 'HTTP Event', desc: 'REST API Request Payload', icon: Globe, color: 'text-cyan-400', border: 'border-cyan-500/40' },
          { type: 'Queue', label: 'Queue Event', desc: 'SQS / RabbitMQ Message', icon: Inbox, color: 'text-purple-400', border: 'border-purple-500/40' },
          { type: 'Storage', label: 'Storage Event', desc: 'S3 Bucket Notification', icon: HardDrive, color: 'text-emerald-400', border: 'border-emerald-500/40' },
          { type: 'Scheduled', label: 'Scheduled Event', desc: 'Cron / CloudWatch Timer', icon: Calendar, color: 'text-amber-400', border: 'border-amber-500/40' }
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = selectedType === item.type;
          return (
            <div
              key={item.type}
              onClick={() => handleGenerateType(item.type)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? `bg-slate-900 ${item.border} shadow-xl scale-[1.02]`
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
              </div>
              <h3 className="text-sm font-bold text-slate-100">{item.label}</h3>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Editor & Payload Customizer */}
      <div className="h-[480px]">
        <JsonViewer
          value={generatedPayload}
          onChange={setGeneratedPayload}
          title={`Generated Payload (${selectedType} Trigger)`}
        />
      </div>

      {/* Action footer */}
      <div className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-xl">
        <button
          onClick={() => handleGenerateType(selectedType)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-mono font-semibold rounded-lg flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Regenerate Fresh Payload</span>
        </button>

        <button
          onClick={handleProceed}
          className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs rounded-lg transition-all shadow-lg"
        >
          Start Event Simulation Stage
        </button>
      </div>
    </div>
  );
}
