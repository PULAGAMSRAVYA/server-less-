import ServiceModel from '../models/Service.js';
import { inMemoryStore } from '../config/db.js';
import mongoose from 'mongoose';

export async function getServices(req, res) {
  if (mongoose.connection.readyState === 1) {
    try {
      const list = await ServiceModel.find();
      if (list && list.length > 0) return res.json(list);
    } catch (e) {}
  }
  return res.json(inMemoryStore.services);
}

export async function createService(req, res) {
  const data = req.body;
  if (!data.id) data.id = 'srv-' + Date.now();

  if (mongoose.connection.readyState === 1) {
    try {
      await ServiceModel.create(data);
    } catch (e) {}
  }

  inMemoryStore.services.push(data);
  return res.status(201).json(data);
}

export async function deleteService(req, res) {
  const { id } = req.params;
  if (mongoose.connection.readyState === 1) {
    try {
      await ServiceModel.deleteOne({ id });
    } catch (e) {}
  }
  inMemoryStore.services = inMemoryStore.services.filter(s => s.id !== id);
  return res.json({ message: 'Service deleted.' });
}
