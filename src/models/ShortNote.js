import mongoose from 'mongoose';

const NoteVersionSchema = new mongoose.Schema({
  version: Number,
  title: String,
  contentHTML: String,
  contentJSON: mongoose.Schema.Types.Mixed,
  modifiedAt: { type: Date, default: Date.now },
  modifiedBy: String,
}, { _id: false });

const ShortNoteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics'], required: true, index: true },
  classLevel: { type: String, enum: ['Class 11', 'Class 12', 'Both'], default: 'Class 11' },
  chapter: { type: String, required: true, trim: true, index: true },
  topic: { type: String, default: 'Complete Chapter', trim: true },
  noteType: { type: String, enum: ['SHORT_NOTE', 'DETAILED_NOTE', 'FORMULA_SHEET'], default: 'SHORT_NOTE' },
  contentJSON: { type: mongoose.Schema.Types.Mixed, default: null },
  contentHTML: { type: String, required: true },
  formulas: [{
    name: String,
    latex: String,
    note: String,
  }],
  readingTimeMinutes: { type: Number, default: 5 },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft', index: true },
  isDemo: { type: Boolean, default: false, index: true },
  sourceJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentJob', default: null },
  version: { type: Number, default: 1 },
  versionHistory: [NoteVersionSchema],
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

export default mongoose.models.ShortNote || mongoose.model('ShortNote', ShortNoteSchema);
