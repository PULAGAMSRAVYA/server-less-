import FunctionModel from '../models/Function.js';
import { inMemoryStore, ensureStoreSeeded } from '../config/db.js';
import mongoose from 'mongoose';

export async function getFunctions(req, res) {
  ensureStoreSeeded();
  if (mongoose.connection.readyState === 1) {
    try {
      const funcs = await FunctionModel.find().sort({ createdAt: -1 });
      if (funcs && funcs.length > 0) return res.json(funcs);
    } catch (e) {}
  }
  return res.json(inMemoryStore.functions);
}

export async function createFunction(req, res) {
  ensureStoreSeeded();
  const funcData = req.body;
  if (!funcData.name || !funcData.code) {
    return res.status(400).json({ error: 'Function name and code are required.' });
  }

  if (!funcData.id) funcData.id = 'func-' + Date.now();

  if (mongoose.connection.readyState === 1) {
    try {
      await FunctionModel.findOneAndUpdate({ id: funcData.id }, funcData, { upsert: true, new: true });
    } catch (e) {}
  }

  const idx = inMemoryStore.functions.findIndex(f => f.id === funcData.id);
  if (idx >= 0) inMemoryStore.functions[idx] = funcData;
  else inMemoryStore.functions.push(funcData);

  return res.status(201).json(funcData);
}

export async function deleteFunction(req, res) {
  const { id } = req.params;
  if (mongoose.connection.readyState === 1) {
    try {
      await FunctionModel.deleteOne({ id });
    } catch (e) {}
  }
  inMemoryStore.functions = inMemoryStore.functions.filter(f => f.id !== id);
  return res.json({ message: 'Function deleted cleanly.' });
}
