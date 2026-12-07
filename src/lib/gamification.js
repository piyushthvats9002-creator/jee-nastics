import Student from '@/models/Student';
import GuestSession from '@/models/GuestSession';
import { XPTransaction, Achievement, Notification } from '@/models/SupportingModels';

export function xpForLevel(level) {
  return Math.floor(150 * Math.pow(level, 1.35));
}

export function calculateLevelFromXP(totalXp) {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: xpForLevel(level),
    progressPercent: Math.min(100, Math.round((remaining / xpForLevel(level)) * 100)),
  };
}

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

export async function awardXP({ actorId, actorType, action, amount, referenceId = '', dedupeKey = '' }) {
  if (dedupeKey) {
    const existing = await XPTransaction.findOne({ actorId, dedupeKey });
    if (existing) return { awarded: false, reason: 'Already awarded for this activity' };
  }

  await XPTransaction.create({ actorId, actorType, action, amount, referenceId, dedupeKey: dedupeKey || undefined });

  const Model = actorType === 'student' ? Student : GuestSession;
  const query = actorType === 'student' ? { _id: actorId } : { guestId: actorId };
  const profile = await Model.findOne(query);
  if (!profile) return { awarded: false };

  profile.xp = (profile.xp || 0) + amount;
  profile.level = calculateLevelFromXP(profile.xp).level;

  const today = getTodayStr();
  if (profile.lastActiveDate !== today) {
    if (profile.lastActiveDate) {
      const diffDays = Math.round(
        (new Date(today).getTime() - new Date(profile.lastActiveDate).getTime()) / (24 * 60 * 60 * 1000)
      );
      if (diffDays === 1) {
        profile.currentStreak = (profile.currentStreak || 0) + 1;
        profile.comebackMode = { active: false, daysMissed: 0, targetQuestionsToday: 5 };
      } else if (diffDays > 1) {
        profile.currentStreak = 1;
        profile.comebackMode = {
          active: diffDays >= 2,
          daysMissed: diffDays - 1,
          targetQuestionsToday: Math.min(10, 3 + diffDays),
        };
      }
    } else {
      profile.currentStreak = 1;
    }
    profile.longestStreak = Math.max(profile.longestStreak || 0, profile.currentStreak);
    profile.lastActiveDate = today;
  }

  await profile.save();
  await evaluateAchievements({ actorId, actorType, profile });
  return { awarded: true, xp: profile.xp, level: profile.level, streak: profile.currentStreak };
}

export async function unlockBadge({ actorId, actorType, badgeKey, title, description }) {
  try {
    await Achievement.create({ actorId, actorType, badgeKey, title, description });
    await Notification.create({
      actorId,
      actorType,
      type: 'ACHIEVEMENT',
      title: `Badge Unlocked: ${title}`,
      message: description,
      actionUrl: '/dashboard',
    });
  } catch {
    // Already unlocked (unique index)
  }
}

async function evaluateAchievements({ actorId, actorType, profile }) {
  if (profile.currentStreak >= 7) {
    await unlockBadge({
      actorId,
      actorType,
      badgeKey: 'SEVEN_DAY_STREAK',
      title: 'Seven-Day Streak',
      description: 'Maintained 7 consecutive days of JEE preparation on JEEnastics.',
    });
  }
  if (profile.xp >= 500) {
    await unlockBadge({
      actorId,
      actorType,
      badgeKey: 'CONSISTENCY_CHAMPION',
      title: 'Consistency Champion',
      description: 'Earned over 500 XP through disciplined study and revisions.',
    });
  }
}
