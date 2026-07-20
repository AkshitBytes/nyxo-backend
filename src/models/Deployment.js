import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  deploymentNumber: { type: Number, required: true },
  status: {
    type: String,
    enum: ['uploaded', 'building', 'running', 'failed', 'inactive'],
    default: 'uploaded'
  },
  path: { type: String, required: true },
  imageTag: { type: String, default: null },
  containerId: { type: String, default: null },
  port: { type: Number, default: null },
  url: { type: String, default: null },
  buildLog: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

deploymentSchema.index({ projectId: 1, deploymentNumber: -1 });

export default mongoose.model('Deployment', deploymentSchema);