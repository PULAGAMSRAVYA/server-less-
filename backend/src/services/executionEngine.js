import vm from 'vm';

export async function runFunctionInSandbox(code, eventPayload = {}, envVars = {}, timeoutMs = 5000) {
  const startTime = Date.now();
  const startIso = new Date().toISOString();
  const logs = [];

  logs.push(`[${new Date().toISOString()}] [Node VM Engine] Initializing function sandbox...`);
  logs.push(`[${new Date().toISOString()}] [Node VM Engine] Loaded event payload structure.`);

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

  const sandbox = {
    exports: {},
    module: { exports: {} },
    console: mockConsole,
    process: { env: envVars },
    event: eventPayload,
    context: {
      functionName: 'BackendServerlessHandler',
      awsRequestId: 'req-backend-' + Math.random().toString(36).substring(2, 9),
      getRemainingTimeInMillis: () => Math.max(0, timeoutMs - (Date.now() - startTime))
    },
    setTimeout,
    clearTimeout,
    Date,
    JSON,
    Math,
    Error,
    Buffer
  };

  try {
    const contextObj = vm.createContext(sandbox);
    const script = new vm.Script(`
      (async () => {
        ${code}
        if (typeof exports !== 'undefined' && typeof exports.handler === 'function') {
          return await exports.handler(event, context);
        } else if (typeof handler === 'function') {
          return await handler(event, context);
        } else {
          throw new Error("No handler found! Define 'exports.handler = async (event, context) => { ... }'");
        }
      })()
    `);

    logs.push(`[${new Date().toISOString()}] Invoking function handler logic...`);

    const resultPromise = script.runInContext(contextObj, { timeout: timeoutMs });
    const output = await resultPromise;
    const endTime = Date.now();
    const duration = endTime - startTime;

    logs.push(`[${new Date().toISOString()}] Function execution completed in ${duration}ms.`);

    return {
      status: 'SUCCESS',
      output,
      error: null,
      logs,
      duration,
      startTime: startIso,
      endTime: new Date().toISOString()
    };
  } catch (err) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    const isTimeout = err.message.includes('Script execution timed out') || err.message.includes('timed out');
    const status = isTimeout ? 'TIMEOUT' : 'FAILED';

    logs.push(`[${new Date().toISOString()}] [Sandbox Exception] ${err.message}`);

    return {
      status,
      output: null,
      error: err.message,
      logs,
      duration,
      startTime: startIso,
      endTime: new Date().toISOString()
    };
  }
}
