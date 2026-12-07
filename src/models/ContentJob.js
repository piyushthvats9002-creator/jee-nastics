import mongoose from 'mongoose';

const ContentJobSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalMimeType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  storageUrl: { type: String, default: '' },
  intendedType: {
    type: String,
    enum: [
      'SHORT_NOTES', 'DETAILED_NOTES', 'PYQ_BANK', 'MOCK_TEST',
      'PRACTICE_BANK', 'SOLUTIONS', 'MIND_MAP', 'COURSE_MATERIAL',
      'FORMULA_SHEET', 'GENERAL',
    ],
    required: true,
  },
  detectedType: { type: String, default: '' },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true },
  classLevel: { type: String, enum: ['Class 11', 'Class 12', 'Both'], default: 'Class 11' },
  chapter: { type: String, default: 'General' },
  topic: { type: String, default: '' },
  examType: { type: String, enum: ['JEE_MAIN', 'JEE_ADVANCED', 'PRACTICE'], default: 'PRACTICE' },
  status: {
    type: String,
    enum: ['UPLOADED', 'EXTRACTING', 'STRUCTURING', 'REVIEW', 'PUBLISHED', 'FAILED', 'ARCHIVED'],
    default: 'UPLOADED',
    index: true,
  },
  extractedText: { type: String, default: '' },
  structuredDraft: { type: mongoose.Schema.Types.Mixed, default: null },
  validationFlags: [{
    severity: { type: String, enum: ['warning', 'error', 'info'], default: 'warning' },
    message: String,
  }],
  publishedTargetIds: [{ type: String }],
  errorMessage: { type: String, default: '' },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

export default mongoose.models.ContentJob || mongoose.model('ContentJob', ContentJobSchema);
