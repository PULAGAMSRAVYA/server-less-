import { executeServerlessFunction } from '../utils/codeEvaluator';

/**
 * Event Simulation Engine
 * Simulates serverless event dispatch, ordering, retries, delays, failures, and timeouts.
 */
export async function runEventSimulation({
  func,
  eventPayload,
  config = {},
  onStatusUpdate = () => {}
}) {
  const {
    delayMs = 200,
    maxRetries = 0,
    simulateFailure = false,
    timeoutMs = 5000,
    order = 'Sequential'
  } = config;

  const logs = [];
  const startTime = Date.now();
  const startIso = new Date().toISOString();

  const addLog = (msg, type = 'INFO') => {
    const entry = `[${type}] [${new Date().toLocaleTimeString()}] ${msg}`;
    logs.push(entry);
    return entry;
  };

  // Step 1: Event Created
  onStatusUpdate({ step: 'Event Created', status: 'RUNNING', logs: [...logs] });
  addLog(`Event object created (${func.triggerType} Trigger)`);
  if (delayMs > 0) {
    addLog(`Applying configured event delay: ${delayMs}ms...`);
    await new Promise(res => setTimeout(res, Math.min(delayMs, 2000)));
  }

  // Step 2: Event Dispatched
  onStatusUpdate({ step: 'Event Dispatched', status: 'RUNNING', logs: [...logs] });
  addLog(`Dispatching event payload to target function: ${func.name}`);
  addLog(`Execution Mode: ${order} | Timeout limit: ${timeoutMs}ms | Retries allowed: ${maxRetries}`);

  // Step 3: Function Triggered
  onStatusUpdate({ step: 'Function Triggered', status: 'RUNNING', logs: [...logs] });
  addLog(`Function endpoint invoked. Allocating ${func.memory || 256}MB memory...`);

  // Step 4: Function Executing with Retries and Failure handling
  onStatusUpdate({ step: 'Function Executing', status: 'RUNNING', logs: [...logs] });
  
  let currentAttempt = 0;
  let finalResult = null;
  let success = false;

  while (currentAttempt <= maxRetries && !success) {
    if (currentAttempt > 0) {
      onStatusUpdate({ step: 'Retrying Attempt', status: 'RETRYING', logs: [...logs] });
      addLog(`[RETRY] Attempt ${currentAttempt}/${maxRetries} starting...`, 'WARN');
      await new Promise(res => setTimeout(res, 400));
    }

    if (simulateFailure && currentAttempt < maxRetries) {
      addLog(`[SIMULATION FORCE FAILURE] Injected failure scenario on attempt ${currentAttempt + 1}.`, 'ERROR');
      currentAttempt++;
      continue;
    }

    // Execute actual or simulated function code
    finalResult = await executeServerlessFunction(
      func.code,
      eventPayload,
      func.envVars || {},
      timeoutMs
    );

    logs.push(...finalResult.logs);

    if (finalResult.status === 'SUCCESS') {
      success = true;
    } else {
      currentAttempt++;
    }
  }

  // Step 5: Execution Completed & Step 6: Result Recorded
  const endTime = Date.now();
  const endIso = new Date().toISOString();
  const totalDuration = endTime - startTime;

  const finalStatus = success ? 'SUCCESS' : (finalResult?.status || 'FAILED');

  onStatusUpdate({ step: 'Execution Completed', status: finalStatus, logs: [...logs] });
  addLog(`Simulation finalized. Final status: ${finalStatus} in ${totalDuration}ms.`, finalStatus === 'SUCCESS' ? 'SUCCESS' : 'ERROR');

  onStatusUpdate({ step: 'Result Recorded', status: finalStatus, logs: [...logs] });

  return {
    id: 'sim-' + Math.random().toString(36).substring(2, 9),
    functionName: func.name,
    eventType: func.triggerType,
    status: finalStatus,
    duration: totalDuration,
    retryCount: Math.max(0, currentAttempt - (success ? 1 : 0)),
    startTime: startIso,
    endTime: endIso,
    payload: eventPayload,
    output: finalResult?.output || null,
    error: finalResult?.error || (success ? null : 'Failure injection simulated'),
    logs
  };
}

/**
 * Multi-service cascade workflow simulation
 */
export async function runMultiServiceCascade(services, functions, events, onStepUpdate) {
  const results = [];
  for (let i = 0; i < services.length; i++) {
    const srv = services[i];
    onStepUpdate({ serviceId: srv.id, status: 'Running', message: `Executing ${srv.name}...` });

    const targetFunc = functions.find(f => f.id === srv.functionId) || functions[0];
    const targetEvent = events.find(e => e.type === targetFunc?.triggerType) || events[0];

    const simResult = await runEventSimulation({
      func: targetFunc,
      eventPayload: targetEvent.payload,
      config: { delayMs: 150, maxRetries: 1, timeoutMs: 4000 }
    });

    results.push({ service: srv, result: simResult });

    if (simResult.status !== 'SUCCESS') {
      onStepUpdate({ serviceId: srv.id, status: 'Failed', message: `Service ${srv.name} failed: ${simResult.error}` });
      break;
    } else {
      onStepUpdate({ serviceId: srv.id, status: 'Stopped', message: `Service ${srv.name} completed successfully.` });
    }
  }
  return results;
}
