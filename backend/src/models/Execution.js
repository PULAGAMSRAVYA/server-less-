import mongoose from 'mongoose';

const executionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  functionName: { type: String, required: true },
  eventType: { type: String, required: true },
  status: { type: String, enum: ['SUCCESS', 'FAILED', 'RETRYING', 'TIMEOUT'], required: true },
  duration: { type: Number, required: true },
  retryCount: { type: Number, default: 0 },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date, default: Date.now },
  payload: { type: Object },
  output: { type: Object },
  error: { type: String },
  logs: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Execution', executionSchema);
