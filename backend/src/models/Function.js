import mongoose from 'mongoose';

const functionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  runtime: { type: String, default: 'nodejs18.x' },
  triggerType: { type: String, enum: ['HTTP', 'Queue', 'Storage', 'Scheduled'], default: 'HTTP' },
  memory: { type: Number, default: 256 },
  timeout: { type: Number, default: 3000 },
  envVars: { type: Object, default: {} },
  code: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Function', functionSchema);
