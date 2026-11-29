import { runFunctionInSandbox } from '../services/executionEngine.js';
import ExecutionModel from '../models/Execution.js';
import { inMemoryStore } from '../config/db.js';

export async function runSimulationJob(req, res) {
  const { func, eventPayload, config } = req.body;
  if (!func || !func.code) {
    return res.status(400).json({ error: 'Function definition and code required.' });
  }

  const { delayMs = 100, maxRetries = 0, simulateFailure = false, timeoutMs = 5000 } = config || {};

  const logs = [];
  logs.push(`[${new Date().toISOString()}] Simulation job initiated on backend.`);
  if (delayMs > 0) logs.push(`[${new Date().toISOString()}] Configured event delay applied: ${delayMs}ms.`);

  let attempt = 0;
  let success = false;
  let result = null;

  while (attempt <= maxRetries && !success) {
    if (attempt > 0) logs.push(`[WARN] Retry attempt ${attempt}/${maxRetries} starting...`);
    
    if (simulateFailure && attempt < maxRetries) {
      logs.push(`[ERROR] Injected failure scenario triggered on attempt ${attempt + 1}.`);
      attempt++;
      continue;
    }

    result = await runFunctionInSandbox(func.code, eventPayload || {}, func.envVars || {}, timeoutMs);
    logs.push(...result.logs);

    if (result.status === 'SUCCESS') success = true;
    else attempt++;
  }

  const record = {
    id: 'sim-be-' + Date.now(),
    functionName: func.name || 'ServerlessHandler',
    eventType: func.triggerType || 'HTTP',
    status: success ? 'SUCCESS' : (result?.status || 'FAILED'),
    duration: result?.duration || 100,
    retryCount: Math.max(0, attempt - (success ? 1 : 0)),
    startTime: new Date().toISOString(),
    endTime: new Date().toISOString(),
    payload: eventPayload,
    output: result?.output || null,
    error: result?.error || (success ? null : 'Simulated failure'),
    logs
  };

  try {
    await ExecutionModel.create(record);
  } catch (e) {}
  inMemoryStore.executions.unshift(record);

  return res.json(record);
}
