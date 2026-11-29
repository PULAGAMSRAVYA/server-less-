const API_BASE = 'http://localhost:5000/api';

async function testAllRoutes() {
  console.log('Testing Backend REST API Routes...\n');

  const routes = [
    { name: 'Health Check', url: `${API_BASE}/health`, method: 'GET' },
    { name: 'Get Functions', url: `${API_BASE}/functions`, method: 'GET' },
    { name: 'Get Events', url: `${API_BASE}/events`, method: 'GET' },
    { name: 'Get Executions', url: `${API_BASE}/executions`, method: 'GET' },
    { name: 'Get Logs', url: `${API_BASE}/logs`, method: 'GET' },
    { name: 'Get Metrics', url: `${API_BASE}/metrics`, method: 'GET' },
    { name: 'Get Services', url: `${API_BASE}/services`, method: 'GET' },
    { name: 'Seed Demo Data', url: `${API_BASE}/demo/seed`, method: 'POST' },
    { 
      name: 'Trigger Simulation', 
      url: `${API_BASE}/simulations`, 
      method: 'POST', 
      body: JSON.stringify({
        func: { name: 'TestFunc', triggerType: 'HTTP', code: 'exports.handler = async () => ({ status: "OK" });' },
        eventPayload: { test: true },
        config: { delayMs: 50 }
      })
    }
  ];

  let passed = 0;
  for (const route of routes) {
    try {
      const res = await fetch(route.url, {
        method: route.method,
        headers: { 'Content-Type': 'application/json' },
        body: route.body
      });
      const data = await res.json();
      console.log(`[PASS] ${route.method} ${route.url} (${res.status}) ->`, Array.isArray(data) ? `Array[${data.length}]` : (data.message || data.status || 'OK'));
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${route.method} ${route.url} ->`, err.message);
    }
  }

  console.log(`\nResults: ${passed}/${routes.length} API Routes Verified!`);
}

testAllRoutes();
