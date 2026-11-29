import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['HTTP', 'Queue', 'Storage', 'Scheduled'], required: true },
  payload: { type: Object, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Event', eventSchema);
