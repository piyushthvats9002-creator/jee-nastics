import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie, GUEST_COOKIE_NAME } from '@/lib/guest';
import { guestUpdateSchema, sanitizeText } from '@/lib/validators';
import { calculateLevelFromXP } from '@/lib/gamification';
import Student from '@/models/Student';
import GuestSession from '@/models/GuestSession';
import Mistake from '@/models/Mistake';
import TestAttempt from '@/models/TestAttempt';
import RevisionSchedule from '@/models/RevisionSchedule';

export async function GET(req) {
  try {
    const actor = await getCurrentActor();
    const { searchParams } = new URL(req.url);

    if (searchParams.get('export') === 'true') {
      const [mistakes, attempts, revisions] = await Promise.all([
        Mistake.find({ actorId: actor.actorId }).lean(),
        TestAttempt.find({ actorId: actor.actorId }).lean(),
        RevisionSchedule.find({ actorId: actor.actorId }).lean(),
      ]);
      const payload = {
        exportedAt: new Date().toISOString(),
        actorType: actor.actorType,
        displayName: actor.displayName,
        xp: actor.record.xp,
        level: actor.record.level,
        mistakes,
        testAttempts: attempts,
        revisions,
      };
      return new NextResponse(JSON.stringify(payload, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="jeenastics-my-data.json"',
        },
      });
    }

    const levelInfo = calculateLevelFromXP(actor.record.xp || 0);
    const res = NextResponse.json({
      actorId: actor.actorId,
      actorType: actor.actorType,
      displayName: actor.displayName,
      email: actor.email,
      isAdmin: actor.isAdmin,
      xp: actor.record.xp || 0,
      ...levelInfo,
      currentStreak: actor.record.currentStreak || 0,
      longestStreak: actor.record.longestStreak || 0,
      dailyStudyGoalMinutes: actor.record.dailyStudyGoalMinutes || 120,
      targetExam: actor.record.targetExam || 'JEE Main + Advanced',
      targetYear: actor.record.targetYear || 2028,
      classLevel: actor.record.classLevel || 'Class 11',
      dreamCollege: actor.record.dreamCollege || 'IIT Bombay',
      aiMentorStyle: actor.record.aiMentorStyle || 'DETAILED',
      focusMode: Boolean(actor.record.focusMode),
      comebackMode: actor.record.comebackMode || { active: false },
      preferences: actor.record.preferences || { theme: 'dark', inAppNotifications: true },
    });

    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const actor = await getCurrentActor();
    const body = await req.json();
    const parsed = guestUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    if (parsed.data.displayName !== undefined) {
      actor.record.displayName = sanitizeText(parsed.data.displayName);
    }
    if (parsed.data.dailyStudyGoalMinutes !== undefined) {
      actor.record.dailyStudyGoalMinutes = parsed.data.dailyStudyGoalMinutes;
    }
    if (parsed.data.targetExam) actor.record.targetExam = parsed.data.targetExam;
    if (parsed.data.targetYear) actor.record.targetYear = parsed.data.targetYear;
    if (parsed.data.classLevel) actor.record.classLevel = parsed.data.classLevel;
    if (parsed.data.dreamCollege !== undefined) actor.record.dreamCollege = sanitizeText(parsed.data.dreamCollege);
    if (parsed.data.aiMentorStyle) actor.record.aiMentorStyle = parsed.data.aiMentorStyle;
    if (parsed.data.focusMode !== undefined) actor.record.focusMode = parsed.data.focusMode;
    if (parsed.data.preferences) {
      actor.record.preferences = { ...actor.record.preferences, ...parsed.data.preferences };
    }
    await actor.record.save();

    const res = NextResponse.json({ ok: true, displayName: actor.record.displayName, preferences: actor.record.preferences });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const actor = await getCurrentActor();
    await Promise.all([
      Mistake.deleteMany({ actorId: actor.actorId }),
      TestAttempt.deleteMany({ actorId: actor.actorId }),
      RevisionSchedule.deleteMany({ actorId: actor.actorId }),
    ]);

    if (actor.actorType === 'student') {
      await Student.deleteOne({ _id: actor.actorId });
    } else {
      await GuestSession.deleteOne({ guestId: actor.actorId });
    }

    const res = NextResponse.json({ ok: true, message: 'All associated account/guest data deleted.' });
    res.cookies.delete(GUEST_COOKIE_NAME);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}