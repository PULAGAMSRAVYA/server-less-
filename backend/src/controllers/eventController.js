import EventModel from '../models/Event.js';
import { inMemoryStore } from '../config/db.js';
import mongoose from 'mongoose';

export async function getEvents(req, res) {
  if (mongoose.connection.readyState === 1) {
    try {
      const events = await EventModel.find().sort({ createdAt: -1 });
      if (events && events.length > 0) return res.json(events);
    } catch (e) {}
  }
  return res.json(inMemoryStore.events);
}

export async function createEvent(req, res) {
  const evtData = req.body;
  if (!evtData.id) evtData.id = 'evt-' + Date.now();

  if (mongoose.connection.readyState === 1) {
    try {
      await EventModel.create(evtData);
    } catch (e) {}
  }

  inMemoryStore.events.push(evtData);
  return res.status(201).json(evtData);
}
