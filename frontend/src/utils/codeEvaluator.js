/**
 * Local Function Execution Evaluator
 * Safely executes standard Node.js serverless functions:
 * exports.handler = async (event, context) => { ... }
 */
export async function executeServerlessFunction(code, eventPayload, envVars = {}, timeoutMs = 5000) {
  const startTime = Date.now();
  const startIso = new Date().toISOString();
  const logs = [];

  logs.push(`[${new Date().toISOString()}] Initializing local serverless sandbox worker...`);
  logs.push(`[${new Date().toISOString()}] Loading event payload (${JSON.stringify(eventPayload).length} bytes)...`);
  logs.push(`[${new Date().toISOString()}] Setting environment variables: ${Object.keys(envVars).join(', ') || 'None'}`);

  // Create isolated log context
  const mockConsole = {
    log: (...args) => {
      const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
      logs.push(`[LOG ${new Date().toLocaleTimeString()}] ${msg}`);
    },
    warn: (...args) => {
      const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
      logs.push(`[WARN ${new Date().toLocaleTimeString()}] ${msg}`);
    },
    error: (...args) => {
      const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
      logs.push(`[ERROR ${new Date().toLocaleTimeString()}] ${msg}`);
    }
  };

  const context = {
    functionName: 'LocalServerlessHandler',
    awsRequestId: 'req-' + Math.random().toString(36).substring(2, 11),
    getRemainingTimeInMillis: () => Math.max(0, timeoutMs - (Date.now() - startTime)),
    env: { ...process?.env, ...envVars }
  };

  try {
    // Construct execution sandbox function
    const wrappedCode = `
      ${code}
      if (typeof exports !== 'undefined' && exports.handler) {
        return exports.handler(event, context);
      } else if (typeof handler === 'function') {
        return handler(event, context);
      } else {
        throw new Error("No handler function found! Define 'exports.handler = async (event, context) => { ... }'");
      }
    `;

    // Wrap execution with timeout promise race
    const executionPromise = new Promise(async (resolve, reject) => {
      try {
        const fn = new Function('event', 'context', 'console', 'process', wrappedCode);
        const processMock = { env: envVars };
        const result = await fn(eventPayload, context, mockConsole, processMock);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    });

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Function execution timed out after ${timeoutMs}ms limit.`));
      }, timeoutMs);
    });

    logs.push(`[${new Date().toISOString()}] Function triggered. Executing logic...`);
    const output = await Promise.race([executionPromise, timeoutPromise]);
    const endTime = Date.now();
    const endIso = new Date().toISOString();
    const duration = endTime - startTime;

    logs.push(`[${new Date().toISOString()}] Function completed successfully in ${duration}ms.`);
    logs.push(`[SUCCESS] Status: SUCCESS | Return output captured.`);

    return {
      status: 'SUCCESS',
      output,
      error: null,
      logs,
      duration,
      startTime: startIso,
      endTime: endIso
    };
  } catch (err) {
    const endTime = Date.now();
    const endIso = new Date().toISOString();
    const duration = endTime - startTime;
    const isTimeout = err.message.includes('timed out');
    const status = isTimeout ? 'TIMEOUT' : 'FAILED';

    logs.push(`[${new Date().toISOString()}] Execution interrupted: ${err.message}`);
    logs.push(`[${status}] Status: ${status} | Error trace recorded.`);

    return {
      status,
      output: null,
      error: err.message,
      logs,
      duration,
      startTime: startIso,
      endTime: endIso
    };
  }
}
