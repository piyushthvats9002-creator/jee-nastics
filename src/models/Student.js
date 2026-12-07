import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  displayName: { type: String, default: 'JEE Aspirant', trim: true, maxlength: 60 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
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
}, { timestamps: true });

export default mongoose.models.Student || mongoose.model('Student', StudentSchema);