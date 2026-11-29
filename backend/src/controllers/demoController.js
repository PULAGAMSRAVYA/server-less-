import FunctionModel from '../models/Function.js';
import EventModel from '../models/Event.js';
import ExecutionModel from '../models/Execution.js';
import ServiceModel from '../models/Service.js';
import { inMemoryStore } from '../config/db.js';
import { INITIAL_FUNCTIONS, INITIAL_EVENTS, INITIAL_SERVICES, INITIAL_EXECUTIONS } from '../utils/seedData.js';
import mongoose from 'mongoose';

export async function seedDemo(req, res) {
  if (mongoose.connection.readyState === 1) {
    try {
      await FunctionModel.deleteMany({});
      await EventModel.deleteMany({});
      await ExecutionModel.deleteMany({});
      await ServiceModel.deleteMany({});
    } catch (e) {}
  }

  inMemoryStore.functions = [...INITIAL_FUNCTIONS];
  inMemoryStore.events = [...INITIAL_EVENTS];
  inMemoryStore.executions = [...INITIAL_EXECUTIONS];
  inMemoryStore.services = [...INITIAL_SERVICES];

  return res.json({ message: 'Demo dataset re-seeded cleanly on backend.', functions: inMemoryStore.functions.length });
}

export async function clearAll(req, res) {
  if (mongoose.connection.readyState === 1) {
    try {
      await FunctionModel.deleteMany({});
      await EventModel.deleteMany({});
      await ExecutionModel.deleteMany({});
      await ServiceModel.deleteMany({});
    } catch (e) {}
  }

  inMemoryStore.functions = [];
  inMemoryStore.events = [];
  inMemoryStore.executions = [];
  inMemoryStore.services = [];

  return res.json({ message: 'Database cleared cleanly.' });
}
