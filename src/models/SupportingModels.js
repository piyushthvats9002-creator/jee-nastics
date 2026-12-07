import mongoose from 'mongoose';

const XPTransactionSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  action: { type: String, required: true },
  amount: { type: Number, required: true },
  referenceId: { type: String, default: '' },
  dedupeKey: { type: String, index: true },
}, { timestamps: true });

const AchievementSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  badgeKey: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  unlockedAt: { type: Date, default: Date.now },
}, { timestamps: true });
AchievementSchema.index({ actorId: 1, badgeKey: 1 }, { unique: true });

const NotificationSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  type: { type: String, enum: ['REVISION', 'MISTAKE', 'TEST', 'STREAK', 'ACHIEVEMENT', 'ANNOUNCEMENT'], default: 'REVISION' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  actionUrl: { type: String, default: '/dashboard' },
  isRead: { type: Boolean, default: false, index: true },
}, { timestamps: true });

const BookmarkSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  itemType: { type: String, enum: ['QUESTION', 'NOTE', 'MINDMAP', 'FORMULA'], required: true },
  itemId: { type: String, required: true },
  title: { type: String, required: true },
  subject: { type: String, default: '' },
  chapter: { type: String, default: '' },
}, { timestamps: true });
BookmarkSchema.index({ actorId: 1, itemType: 1, itemId: 1 }, { unique: true });

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics', 'All'], default: 'All' },
  level: { type: String, enum: ['JEE Main', 'JEE Advanced', 'Both'], default: 'Both' },
  description: { type: String, default: '' },
  modules: [{
    title: String,
    chapter: String,
    noteIds: [String],
    mindMapIds: [String],
  }],
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  isDemo: { type: Boolean, default: false },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

const FeedbackSchema = new mongoose.Schema({
  actorId: { type: String, default: 'anonymous' },
  name: { type: String, default: '' },
  category: { type: String, enum: ['FEEDBACK', 'BUG', 'QUESTION_ISSUE', 'FEATURE'], default: 'FEEDBACK' },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['OPEN', 'REVIEWED', 'RESOLVED'], default: 'OPEN' },
}, { timestamps: true });

const AnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  priority: { type: String, enum: ['NORMAL', 'IMPORTANT'], default: 'NORMAL' },
  active: { type: Boolean, default: true },
  createdBy: { type: String, default: 'admin' },
}, { timestamps: true });

const StudySessionSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  subject: { type: String, enum: ['Physics', 'Chemistry', 'Mathematics', 'Mixed'], default: 'Mixed' },
  chapter: { type: String, default: '' },
  durationMinutes: { type: Number, required: true, min: 1 },
  activityType: { type: String, enum: ['PYQ', 'MOCK_TEST', 'NOTES', 'REVISION', 'MINDMAP'], default: 'PYQ' },
  completedItems: { type: Number, default: 0 },
}, { timestamps: true });

const PYQAttemptSchema = new mongoose.Schema({
  actorId: { type: String, required: true, index: true },
  actorType: { type: String, enum: ['student', 'guest'], required: true },
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true, index: true },
  questionVersion: { type: Number, default: 1 },
  subject: String,
  chapter: String,
  selectedAnswer: String,
  isCorrect: Boolean,
  timeSpentSeconds: { type: Number, default: 0 },
}, { timestamps: true });
PYQAttemptSchema.index({ actorId: 1, questionId: 1, createdAt: -1 });

export const XPTransaction = mongoose.models.XPTransaction || mongoose.model('XPTransaction', XPTransactionSchema);
export const Achievement = mongoose.models.Achievement || mongoose.model('Achievement', AchievementSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
export const Bookmark = mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema);
export const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);
export const Feedback = mongoose.models.Feedback || mongoose.model('Feedback', FeedbackSchema);
export const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
export const StudySession = mongoose.models.StudySession || mongoose.model('StudySession', StudySessionSchema);
export const PYQAttempt = mongoose.models.PYQAttempt || mongoose.model('PYQAttempt', PYQAttemptSchema);
