import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import { calculateLevelFromXP } from '@/lib/gamification';
import TestAttempt from '@/models/TestAttempt';
import Mistake from '@/models/Mistake';
import RevisionSchedule from '@/models/RevisionSchedule';
import { Achievement, PYQAttempt, Announcement, StudySession } from '@/models/SupportingModels';

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const aid = actor.actorId;
    const now = new Date();

    const [attempts, pyqAttempts, mistakes, revisions, achievements, announcements, sessions] = await Promise.all([
      TestAttempt.find({ actorId: aid, status: 'SUBMITTED' }).sort({ createdAt: -1 }).limit(20).lean(),
      PYQAttempt.find({ actorId: aid }).sort({ createdAt: -1 }).limit(300).lean(),
      Mistake.find({ actorId: aid }).sort({ createdAt: -1 }).lean(),
      RevisionSchedule.find({ actorId: aid, status: { $ne: 'COMPLETED' } }).sort({ nextReviewDate: 1 }).limit(10).lean(),
      Achievement.find({ actorId: aid }).sort({ unlockedAt: -1 }).lean(),
      Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(5).lean(),
      StudySession.find({ actorId: aid }).sort({ createdAt: -1 }).limit(14).lean(),
    ]);

    const subjectStats = {
      Physics: { correct: 0, total: 0 },
      Chemistry: { correct: 0, total: 0 },
      Mathematics: { correct: 0, total: 0 },
    };
    const chapterMap = {};

    const addStat = (subject, chapter, isCorrect) => {
      if (subjectStats[subject]) {
        subjectStats[subject].total += 1;
        if (isCorrect) subjectStats[subject].correct += 1;
      }
      if (chapter) {
        const key = `${subject}::${chapter}`;
        if (!chapterMap[key]) chapterMap[key] = { subject, chapter, correct: 0, total: 0 };
        chapterMap[key].total += 1;
        if (isCorrect) chapterMap[key].correct += 1;
      }
    };

    pyqAttempts.forEach((p) => addStat(p.subject, p.chapter, p.isCorrect));
    attempts.forEach((t) => {
      (t.answers || []).forEach((a) => {
        if (a.status !== 'UNATTEMPTED') addStat(a.subject, a.chapter, a.isCorrect);
      });
    });

    const chaptersList = Object.values(chapterMap).map((c) => ({
      ...c,
      accuracy: c.total ? Math.round((c.correct / c.total) * 100) : 0,
      masteryScore: Math.min(100, Math.round((c.correct / Math.max(1, c.total)) * 85 + Math.min(15, c.total * 1.5))),
    }));

    const strongestChapters = [...chaptersList].sort((a, b) => b.accuracy - a.accuracy).slice(0, 4);
    const weakestChapters = [...chaptersList].sort((a, b) => a.accuracy - b.accuracy).slice(0, 4);

    const totalQuestions = Object.values(subjectStats).reduce((s, x) => s + x.total, 0);
    const totalCorrect = Object.values(subjectStats).reduce((s, x) => s + x.correct, 0);
    const overallAccuracy = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    const subjectAccuracy = Object.entries(subjectStats).map(([subject, s]) => ({
      subject,
      accuracy: s.total ? Math.round((s.correct / s.total) * 100) : 0,
      attempted: s.total,
    }));

    const dueRevisions = revisions.filter((r) => new Date(r.nextReviewDate) <= now);
    const importantMistakes = mistakes.filter((m) => m.importance === 'IMPORTANT').slice(0, 5);

    // Dynamic "What should you study today?" recommendations
    const recommendations = [];
    if (actor.record.comebackMode?.active) {
      recommendations.push({
        type: 'COMEBACK',
        title: `Comeback Mode: Solve ${actor.record.comebackMode.targetQuestionsToday || 5} easy-to-medium questions`,
        reason: `Welcome back after ${actor.record.comebackMode.daysMissed} day(s). Rebuild momentum steadily.`,
        href: '/pyqs',
      });
    }
    if (dueRevisions.length > 0) {
      recommendations.push({
        type: 'REVISION',
        title: `Complete ${dueRevisions.length} due revision(s) today`,
        reason: `Top priority: ${dueRevisions[0].chapter} (${dueRevisions[0].subject})`,
        href: '/revisions',
      });
    }
    if (weakestChapters.length > 0 && weakestChapters[0].accuracy < 65) {
      recommendations.push({
        type: 'WEAK_CHAPTER',
        title: `Strengthen ${weakestChapters[0].chapter} (${weakestChapters[0].accuracy}% accuracy)`,
        reason: 'Review short notes and reattempt flagged mistakes in this chapter.',
        href: '/short-notes',
      });
    }
    if (recommendations.length === 0) {
      recommendations.push({
        type: 'PRACTICE',
        title: 'Start a 15-question PYQ sprint or a Chapter Mock Test',
        reason: 'Build your baseline analytics so JEEnastics can map your strongest and weakest chapters.',
        href: '/mock-tests',
      });
    }

    const weeklyPerformance = attempts
      .slice(0, 7)
      .reverse()
      .map((a, idx) => ({
        label: a.testTitle?.slice(0, 14) || `Test ${idx + 1}`,
        accuracy: a.accuracy || 0,
        score: a.score || 0,
      }));

    const levelInfo = calculateLevelFromXP(actor.record.xp || 0);

    const res = NextResponse.json({
      profile: {
        displayName: actor.displayName,
        actorType: actor.actorType,
        xp: actor.record.xp || 0,
        ...levelInfo,
        currentStreak: actor.record.currentStreak || 0,
        longestStreak: actor.record.longestStreak || 0,
        dailyStudyGoalMinutes: actor.record.dailyStudyGoalMinutes || 120,
        comebackMode: actor.record.comebackMode || { active: false },
      },
      stats: {
        overallAccuracy,
        totalQuestionsAttempted: totalQuestions,
        totalTestsCompleted: attempts.length,
        importantMistakesCount: mistakes.filter((m) => m.importance === 'IMPORTANT').length,
        dueRevisionsCount: dueRevisions.length,
      },
      strongestChapters,
      weakestChapters,
      chapterHeatmap: chaptersList,
      subjectAccuracy,
      weeklyPerformance,
      importantMistakes,
      upcomingRevisions: revisions,
      recentTests: attempts.slice(0, 5),
      recommendations,
      achievements,
      announcements,
      studySessions: sessions,
    });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
