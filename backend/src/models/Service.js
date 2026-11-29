import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  functionId: { type: String, required: true },
  status: { type: String, enum: ['Running', 'Stopped', 'Failed'], default: 'Stopped' },
  dependsOn: [{ type: String }],
  nextServices: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Service', serviceSchema);
