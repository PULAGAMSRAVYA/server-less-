import ExecutionModel from '../models/Execution.js';
import { inMemoryStore } from '../config/db.js';

export async function getLogs(req, res) {
  const { executionId } = req.query;

  try {
    let executions = await ExecutionModel.find().sort({ createdAt: -1 });
    if (executions.length === 0) executions = inMemoryStore.executions;

    if (executionId) {
      const match = executions.find(e => e.id === executionId);
      return res.json(match ? match.logs || [] : []);
    }

    // Return flattened log stream
    const allLogs = executions.flatMap(e => (e.logs || []).map(log => ({
      executionId: e.id,
      functionName: e.functionName,
      status: e.status,
      log
    })));

    return res.json(allLogs);
  } catch (e) {
    if (executionId) {
      const match = inMemoryStore.executions.find(e => e.id === executionId);
      return res.json(match ? match.logs || [] : []);
    }

    const allLogs = inMemoryStore.executions.flatMap(e => (e.logs || []).map(log => ({
      executionId: e.id,
      functionName: e.functionName,
      status: e.status,
      log
    })));

    return res.json(allLogs);
  }
}
