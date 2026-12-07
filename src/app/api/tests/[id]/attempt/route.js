import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import Test from '@/models/Test';
import Question from '@/models/Question';
import TestAttempt from '@/models/TestAttempt';
import { awardXP, unlockBadge } from '@/lib/gamification';

export async function POST(req, { params }) {
  try {
    const actor = await getCurrentActor();
    const { id } = await params;
    const { responses = {}, timePerQuestion = {}, markedForReview = {}, action = 'SUBMIT', totalTimeSeconds = 0 } =
      await req.json();

    const test = await Test.findById(id).populate({ path: 'questions', model: Question }).lean();
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

    if (action === 'AUTOSAVE') {
      let attempt = await TestAttempt.findOne({ actorId: actor.actorId, testId: test._id, status: 'IN_PROGRESS' });
      const answers = (test.questions || []).map((q) => ({
        questionId: q._id,
        questionVersion: q.version || 1,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        difficulty: q.difficulty,
        selectedAnswer: String(responses[q._id.toString()] || ''),
        isMarkedForReview: Boolean(markedForReview[q._id.toString()]),
        timeSpentSeconds: Number(timePerQuestion[q._id.toString()] || 0),
      }));
      if (!attempt) {
        attempt = await TestAttempt.create({
          actorId: actor.actorId,
          actorType: actor.actorType,
          testId: test._id,
          testTitle: test.title,
          answers,
          status: 'IN_PROGRESS',
        });
      } else {
        attempt.answers = answers;
        attempt.totalTimeSeconds = totalTimeSeconds;
        await attempt.save();
      }
      const res = NextResponse.json({ ok: true, attemptId: attempt._id.toString() });
      if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
      return res;
    }

    // FULL EVALUATION + ADVANCED ANALYTICS
    let score = 0;
    let maxScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    const subjectBreakdown = {};
    const chapterBreakdown = {};
    const difficultyBreakdown = { Easy: { c: 0, i: 0, u: 0 }, Medium: { c: 0, i: 0, u: 0 }, Hard: { c: 0, i: 0, u: 0 } };
    const sillyMistakes = [];
    const guessingFlags = [];
    const excessiveTimeQuestions = [];
    const detailedAnswers = [];

    for (const q of test.questions || []) {
      const qid = q._id.toString();
      const userAns = String(responses[qid] || '').trim();
      const correctAns = String(q.correctAnswer || '').trim();
      const tSec = Number(timePerQuestion[qid] || 0);
      const qMarks = q.marks ?? (q.questionType === 'NUMERICAL' ? test.markingScheme?.numericalCorrect : test.markingScheme?.mcqCorrect) ?? 4;
      const qNeg = q.negativeMarks ?? (q.questionType === 'NUMERICAL' ? Math.abs(test.markingScheme?.numericalIncorrect || 0) : Math.abs(test.markingScheme?.mcqIncorrect || 1));

      maxScore += qMarks;
      if (!subjectBreakdown[q.subject]) subjectBreakdown[q.subject] = { score: 0, maxScore: 0, correct: 0, incorrect: 0, unattempted: 0 };
      subjectBreakdown[q.subject].maxScore += qMarks;

      const cKey = `${q.subject} — ${q.chapter}`;
      if (!chapterBreakdown[cKey]) chapterBreakdown[cKey] = { subject: q.subject, chapter: q.chapter, correct: 0, incorrect: 0, unattempted: 0, totalTime: 0 };
      chapterBreakdown[cKey].totalTime += tSec;

      let status = 'UNATTEMPTED';
      let isCorrect = false;
      let marksAwarded = 0;

      if (!userAns) {
        unattemptedCount += 1;
        subjectBreakdown[q.subject].unattempted += 1;
        chapterBreakdown[cKey].unattempted += 1;
        if (difficultyBreakdown[q.difficulty]) difficultyBreakdown[q.difficulty].u += 1;
      } else if (userAns.toLowerCase() === correctAns.toLowerCase()) {
        status = 'CORRECT';
        isCorrect = true;
        marksAwarded = qMarks;
        score += qMarks;
        correctCount += 1;
        subjectBreakdown[q.subject].score += qMarks;
        subjectBreakdown[q.subject].correct += 1;
        chapterBreakdown[cKey].correct += 1;
        if (difficultyBreakdown[q.difficulty]) difficultyBreakdown[q.difficulty].c += 1;
      } else {
        status = 'INCORRECT';
        marksAwarded = -qNeg;
        score -= qNeg;
        incorrectCount += 1;
        subjectBreakdown[q.subject].score -= qNeg;
        subjectBreakdown[q.subject].incorrect += 1;
        chapterBreakdown[cKey].incorrect += 1;
        if (difficultyBreakdown[q.difficulty]) difficultyBreakdown[q.difficulty].i += 1;

        if (q.difficulty === 'Easy') sillyMistakes.push({ questionId: qid, chapter: q.chapter, timeSpentSeconds: tSec });
        if (tSec > 0 && tSec < 18) guessingFlags.push({ questionId: qid, chapter: q.chapter, timeSpentSeconds: tSec });
      }

      if (tSec > 180) {
        excessiveTimeQuestions.push({ questionId: qid, chapter: q.chapter, timeSpentSeconds: tSec, status });
      }

      detailedAnswers.push({
        questionId: q._id,
        questionVersion: q.version || 1,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        difficulty: q.difficulty,
        statement: q.statement,
        options: q.options,
        selectedAnswer: userAns,
        correctAnswer: q.correctAnswer,
        solution: q.solution,
        importantConcept: q.importantConcept,
        isMarkedForReview: Boolean(markedForReview[qid]),
        timeSpentSeconds: tSec,
        isCorrect,
        marksAwarded,
        status,
      });
    }

    const attempted = correctCount + incorrectCount;
    const accuracy = attempted ? Math.round((correctCount / attempted) * 100) : 0;
    const scorePct = maxScore > 0 ? Math.max(0, score / maxScore) : 0;
    // Clearly labeled heuristic estimate — NOT an official NTA percentile
    const estimatedPercentile = Number(Math.min(99.5, Math.max(15, 25 + scorePct * 74)).toFixed(1));
    const avgTimePerQuestion = attempted ? Math.round(totalTimeSeconds / attempted) : 0;

    const analytics = {
      subjectBreakdown,
      chapterBreakdown: Object.values(chapterBreakdown),
      difficultyBreakdown,
      avgTimePerQuestion,
      excessiveTimeQuestions,
      sillyMistakes,
      guessingFlags,
      percentileDisclaimer:
        'Estimated practice percentile based on score ratio only. This is NOT an official NTA JEE Main or IIT JEE Advanced percentile.',
    };

    const saved = await TestAttempt.create({
      actorId: actor.actorId,
      actorType: actor.actorType,
      testId: test._id,
      testTitle: test.title,
      answers: detailedAnswers,
      submittedAt: new Date(),
      status: 'SUBMITTED',
      score,
      maxScore,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracy,
      totalTimeSeconds,
      estimatedPercentile,
      analytics,
    });

    await awardXP({
      actorId: actor.actorId,
      actorType: actor.actorType,
      action: 'MOCK_TEST_COMPLETED',
      amount: 50 + Math.round(accuracy * 0.5),
      referenceId: saved._id.toString(),
      dedupeKey: `test_${test._id}_${saved._id}`,
    });

    await unlockBadge({
      actorId: actor.actorId,
      actorType: actor.actorType,
      badgeKey: 'FIRST_TEST',
      title: 'First Test Completed',
      description: 'Completed your first computer-based mock test on JEEnastics.',
    });

    const res = NextResponse.json({
      attemptId: saved._id.toString(),
      score,
      maxScore,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracy,
      totalTimeSeconds,
      estimatedPercentile,
      analytics,
      detailedAnswers,
    });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
