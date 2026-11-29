import ExecutionModel from '../models/Execution.js';
import { runFunctionInSandbox } from '../services/executionEngine.js';
import { inMemoryStore } from '../config/db.js';
import mongoose from 'mongoose';

export async function getExecutions(req, res) {
  if (mongoose.connection.readyState === 1) {
    try {
      const records = await ExecutionModel.find().sort({ createdAt: -1 });
      if (records && records.length > 0) return res.json(records);
    } catch (e) {}
  }
  return res.json(inMemoryStore.executions);
}

export async function createExecution(req, res) {
  const data = req.body;
  if (!data.id) data.id = 'exec-' + Date.now();

  if (mongoose.connection.readyState === 1) {
    try {
      await ExecutionModel.create(data);
    } catch (e) {}
  }

  inMemoryStore.executions.unshift(data);
  return res.status(201).json(data);
}

export async function runLocalExecution(req, res) {
  const { code, payload, envVars, timeoutMs } = req.body;
  if (!code) return res.status(400).json({ error: 'Function code required.' });

  const result = await runFunctionInSandbox(code, payload || {}, envVars || {}, timeoutMs || 5000);
  return res.json(result);
}
