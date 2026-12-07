import mongoose from 'mongoose';

const RevisionHistorySchema = new mongoose.Schema({
  reviewedAt: { type: Date, default: Date.now },
  wasCorrect: Boolean,
  intervalUsedDays: Number,
  notes: String,
}, { _id: false });

const RevisionScheduleSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  mistakeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mistake', required: true, index: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true },
  chapter: { type: String, required: true },
  topic: { type: String, default: 'General' },
  priority: { type: Number, default: 1, min: 1, max: 5 },
  stepIndex: { type: Number, default: 0 },
  intervalDays: { type: Number, default: 1 },
  nextReviewDate: { type: Date, required: true, index: true },
  status: { type: String, enum: ['PENDING', 'COMPLETED', 'OVERDUE'], default: 'PENDING', index: true },
  repeatedMistakeCount: { type: Number, default: 0 },
  history: [RevisionHistorySchema],
}, { timestamps: true });

RevisionScheduleSchema.index({ actorId: 1, nextReviewDate: 1, status: 1 });

export default mongoose.models.RevisionSchedule || mongoose.model('RevisionSchedule', RevisionScheduleSchema);
