import mongoose from 'mongoose';

const ChapterSchema = new mongoose.Schema({
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true, index: true },
  classLevel: { type: String, enum: ['Class 11', 'Class 12', 'Both'], default: 'Class 11' },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  topics: [{ type: String, trim: true }],
  prerequisites: [{
    chapterName: String,
    subject: String,
    reason: String,
  }],
  weightage: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  order: { type: Number, default: 0 },
}, { timestamps: true });

ChapterSchema.index({ subject: 1, name: 1 });

export default mongoose.models.Chapter || mongoose.model('Chapter', ChapterSchema);
