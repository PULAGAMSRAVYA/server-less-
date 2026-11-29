import mongoose from 'mongoose';
import { INITIAL_FUNCTIONS, INITIAL_EVENTS, INITIAL_SERVICES, INITIAL_EXECUTIONS } from '../utils/seedData.js';

// In-Memory Fallback Database Store
export const inMemoryStore = {
  functions: [...INITIAL_FUNCTIONS],
  events: [...INITIAL_EVENTS],
  simulations: [],
  executions: [...INITIAL_EXECUTIONS],
  logs: [],
  services: [...INITIAL_SERVICES]
};

export function ensureStoreSeeded() {
  if (!inMemoryStore.functions || inMemoryStore.functions.length === 0) {
    inMemoryStore.functions = [...INITIAL_FUNCTIONS];
  }
  if (!inMemoryStore.events || inMemoryStore.events.length === 0) {
    inMemoryStore.events = [...INITIAL_EVENTS];
  }
  if (!inMemoryStore.services || inMemoryStore.services.length === 0) {
    inMemoryStore.services = [...INITIAL_SERVICES];
  }
  if (!inMemoryStore.executions || inMemoryStore.executions.length === 0) {
    inMemoryStore.executions = [...INITIAL_EXECUTIONS];
  }
}

export async function connectDB() {
  ensureStoreSeeded();
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/serverless_simulator_db';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500
    });
    console.log(`[MongoDB] Connected cleanly to ${conn.connection.host}`);
    return { isConnected: true, type: 'mongodb' };
  } catch (err) {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB (${err.message}). Defaulting to built-in In-Memory Database Store.`);
    return { isConnected: false, type: 'in-memory' };
  }
}
