import mongoose from 'mongoose';

const ReattemptLogSchema = new mongoose.Schema({
  attemptedAt: { type: Date, default: Date.now },
  selectedAnswer: String,
  wasCorrect: Boolean,
  repeatedSameMistake: Boolean,
  aiComparisonNote: String,
}, { _id: false });

const MistakeSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
  questionVersion: { type: Number, default: 1 },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true, index: true },
  chapter: { type: String, required: true, index: true },
  topic: { type: String, default: 'General' },
  sourceType: { type: String, enum: ['PYQ', 'MOCK_TEST'], default: 'PYQ' },
  questionSnapshot: { type: String, default: '' },
  studentExplanation: { type: String, required: true, maxlength: 2000 },
  category: {
    type: String,
    enum: [
      'Conceptual mistake',
      'Formula forgotten',
      'Calculation error',
      'Misunderstanding the question',
      'Wrong approach',
      'Time-management issue',
      'Incorrect assumption',
      'Guessing',
      'Other',
    ],
    required: true,
    index: true,
  },
  importance: { type: String, enum: ['IMPORTANT', 'NORMAL'], default: 'NORMAL', index: true },
  aiAnalysis: {
    misunderstood: { type: String, default: '' },
    whyIncorrect: { type: String, default: '' },
    conceptToRevise: { type: String, default: '' },
    rememberNextTime: { type: String, default: '' },
    practiceType: { type: String, default: '' },
    provider: { type: String, default: '' },
    isAIGenerated: { type: Boolean, default: true },
  },
  recurrenceCount: { type: Number, default: 1 },
  revisionStatus: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'MASTERED'], default: 'PENDING', index: true },
  reattemptHistory: [ReattemptLogSchema],
}, { timestamps: true });

MistakeSchema.index({ actorId: 1, subject: 1, chapter: 1, importance: 1 });

export default mongoose.models.Mistake || mongoose.model('Mistake', MistakeSchema);
