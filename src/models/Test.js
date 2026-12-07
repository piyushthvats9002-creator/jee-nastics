import mongoose from 'mongoose';

const TestSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  examType: { type: String, enum: ['JEE_MAIN', 'JEE_ADVANCED'], default: 'JEE_MAIN', index: true },
  testType: {
    type: String,
    enum: ['FULL', 'CHAPTER', 'TOPIC', 'SUBJECT', 'CUSTOM', 'MIXED'],
    default: 'CHAPTER',
    index: true,
  },
  subjects: [{ type: String, enum: ['Physics', 'Chemistry', 'Mathematics'] }],
  chapters: [{ type: String }],
  durationMinutes: { type: Number, default: 60 },
  markingScheme: {
    mcqCorrect: { type: Number, default: 4 },
    mcqIncorrect: { type: Number, default: -1 },
    numericalCorrect: { type: Number, default: 4 },
    numericalIncorrect: { type: Number, default: 0 },
  },
  instructions: [{ type: String }],
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
  isDemo: { type: Boolean, default: false, index: true },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

export default mongoose.models.Test || mongoose.model('Test', TestSchema);
