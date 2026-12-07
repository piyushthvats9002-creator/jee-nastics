import mongoose from 'mongoose';

const GuestSessionSchema = new mongoose.Schema({
  guestId: { type: String, required: true, unique: true, index: true },
  displayName: { type: String, default: '', trim: true, maxlength: 60 },
  xp: { type: Number, default: 0, min: 0 },
  level: { type: Number, default: 1, min: 1 },
  currentStreak: { type: Number, default: 0, min: 0 },
  longestStreak: { type: Number, default: 0, min: 0 },
  revisionStreak: { type: Number, default: 0, min: 0 },
  lastActiveDate: { type: String, default: null },
  dailyStudyGoalMinutes: { type: Number, default: 120 },
  targetExam: { type: String, enum: ['JEE Main + Advanced', 'JEE Main', 'JEE Advanced'], default: 'JEE Main + Advanced' },
  targetYear: { type: Number, default: 2028 },
  classLevel: { type: String, enum: ['Class 11', 'Class 12', 'Dropper'], default: 'Class 11' },
  dreamCollege: { type: String, default: 'IIT Bombay', trim: true, maxlength: 60 },
  aiMentorStyle: { type: String, enum: ['DETAILED', 'CONCISE', 'HINTS_FIRST'], default: 'DETAILED' },
  focusMode: { type: Boolean, default: false },
  comebackMode: {
    active: { type: Boolean, default: false },
    daysMissed: { type: Number, default: 0 },
    targetQuestionsToday: { type: Number, default: 5 },
  },
  preferences: {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    inAppNotifications: { type: Boolean, default: true },
    browserPushEnabled: { type: Boolean, default: false },
    revisionReminders: { type: Boolean, default: true },
  },
  pushSubscription: { type: mongoose.Schema.Types.Mixed, default: null },
  lastActiveAt: { type: Date, default: Date.now },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    index: { expireAfterSeconds: 0 },
  },
}, { timestamps: true });

export default mongoose.models.GuestSession || mongoose.model('GuestSession', GuestSessionSchema);