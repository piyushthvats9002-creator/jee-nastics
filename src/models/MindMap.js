import mongoose from 'mongoose';

const MindMapSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true, index: true },
  chapter: { type: String, required: true, trim: true, index: true },
  description: { type: String, default: '' },
  nodes: [{ type: mongoose.Schema.Types.Mixed }],
  edges: [{ type: mongoose.Schema.Types.Mixed }],
  fallbackImageUrl: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
  isDemo: { type: Boolean, default: false, index: true },
  version: { type: Number, default: 1 },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

export default mongoose.models.MindMap || mongoose.model('MindMap', MindMapSchema);
