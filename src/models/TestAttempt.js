import mongoose from 'mongoose';

const AnswerEntrySchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  questionVersion: { type: Number, default: 1 },
  subject: String,
  chapter: String,
  topic: String,
  difficulty: String,
  selectedAnswer: { type: String, default: '' },
  isMarkedForReview: { type: Boolean, default: false },
  timeSpentSeconds: { type: Number, default: 0 },
  isCorrect: { type: Boolean, default: false },
  marksAwarded: { type: Number, default: 0 },
  status: { type: String, enum: ['CORRECT', 'INCORRECT', 'UNATTEMPTED'], default: 'UNATTEMPTED' },
}, { _id: false });

const TestAttemptSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true, index: true },
  testTitle: { type: String, default: '' },
  answers: [AnswerEntrySchema],
  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date, default: null },
  status: { type: String, enum: ['IN_PROGRESS', 'SUBMITTED'], default: 'IN_PROGRESS', index: true },
  score: { type: Number, default: 0 },
  maxScore: { type: Number, default: 0 },
  correctCount: { type: Number, default: 0 },
  incorrectCount: { type: Number, default: 0 },
  unattemptedCount: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  totalTimeSeconds: { type: Number, default: 0 },
  estimatedPercentile: { type: Number, default: null },
  analytics: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

TestAttemptSchema.index({ actorId: 1, createdAt: -1 });

export default mongoose.models.TestAttempt || mongoose.model('TestAttempt', TestAttemptSchema);
