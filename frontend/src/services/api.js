const API_BASE_URL = '/api';

/**
 * Check Express Backend REST API Health
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      return { online: true, dbType: data.dbType || 'in-memory', message: data.message };
    }
  } catch (err) {
    // API server offline or proxy not connected
  }
  return { online: false, dbType: 'standalone-browser', message: 'Offline / Standalone Demo Mode' };
}

/**
 * Generic API fetch wrapper with timeout and fallback support
 */
async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API Error (${res.status}): ${errorText}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`Backend API call to ${endpoint} failed. Using standalone fallback.`, err.message);
    throw err;
  }
}

export const api = {
  // Functions
  getFunctions: () => request('/functions'),
  createFunction: (data) => request('/functions', { method: 'POST', body: JSON.stringify(data) }),
  deleteFunction: (id) => request(`/functions/${id}`, { method: 'DELETE' }),

  // Events
  getEvents: () => request('/events'),
  createEvent: (data) => request('/events', { method: 'POST', body: JSON.stringify(data) }),

  // Simulations
  startSimulation: (data) => request('/simulations', { method: 'POST', body: JSON.stringify(data) }),
  getSimulations: () => request('/simulations'),

  // Executions
  getExecutions: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return request(`/executions?${params}`);
  },
  createExecution: (data) => request('/executions', { method: 'POST', body: JSON.stringify(data) }),

  // Logs
  getLogs: (executionId) => request(`/logs${executionId ? `?executionId=${executionId}` : ''}`),

  // Metrics
  getMetrics: () => request('/metrics'),

  // Services
  getServices: () => request('/services'),
  createService: (data) => request('/services', { method: 'POST', body: JSON.stringify(data) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  // Demo
  seedDemo: () => request('/demo/seed', { method: 'POST' }),
  clearAll: () => request('/demo/clear', { method: 'POST' })
};
