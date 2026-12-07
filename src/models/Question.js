import mongoose from 'mongoose';

const QuestionVersionSchema = new mongoose.Schema({
  version: Number,
  statement: String,
  options: [String],
  correctAnswer: String,
  solution: String,
  modifiedAt: { type: Date, default: Date.now },
  modifiedBy: String,
}, { _id: false });

const QuestionSchema = new mongoose.Schema({
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true, index: true },
  classLevel: { type: String, enum: ['Class 11', 'Class 12', 'Both'], default: 'Class 11' },
  chapter: { type: String, required: true, trim: true, index: true },
  topic: { type: String, default: 'General', trim: true, index: true },
  subtopic: { type: String, default: '', trim: true },
  examType: { type: String, enum: ['JEE_MAIN', 'JEE_ADVANCED', 'PRACTICE', 'CUSTOM'], default: 'PRACTICE', index: true },
  year: { type: Number, default: null, index: true },
  shift: { type: String, default: '' },
  questionNumber: { type: String, default: '' },
  questionType: { type: String, enum: ['MCQ_SINGLE', 'MCQ_MULTI', 'NUMERICAL'], default: 'MCQ_SINGLE' },
  statement: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  options: [{ type: String }],
  correctAnswer: { type: String, default: '' },
  answerVerified: { type: Boolean, default: false },
  solution: { type: String, default: '' },
  importantConcept: { type: String, default: '' },
  commonApproach: { type: String, default: '' },
  alternativeSolution: { type: String, default: '' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium', index: true },
  marks: { type: Number, default: 4 },
  negativeMarks: { type: Number, default: 1 },
  isAuthenticPYQ: { type: Boolean, default: false, index: true },
  isAIGenerated: { type: Boolean, default: false },
  isDemo: { type: Boolean, default: false, index: true },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
  sourceJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentJob', default: null },
  version: { type: Number, default: 1 },
  versionHistory: [QuestionVersionSchema],
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

QuestionSchema.index({ subject: 1, chapter: 1, isAuthenticPYQ: 1, status: 1 });

export default mongoose.models.Question || mongoose.model('Question', QuestionSchema);
