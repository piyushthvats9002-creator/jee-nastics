import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import Question from '@/models/Question';
import Mistake from '@/models/Mistake';
import RevisionSchedule from '@/models/RevisionSchedule';
import { PYQAttempt } from '@/models/SupportingModels';
import { awardXP, unlockBadge } from '@/lib/gamification';
import { computeNextRevision } from '@/lib/revision';

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const { questionId, selectedAnswer, timeSpentSeconds = 0 } = await req.json();

    const question = await Question.findById(questionId);
    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const normalizedUser = String(selectedAnswer || '').trim().toLowerCase();
    const normalizedCorrect = String(question.correctAnswer || '').trim().toLowerCase();
    const isCorrect = normalizedUser !== '' && normalizedUser === normalizedCorrect;

    await PYQAttempt.create({
      actorId: actor.actorId,
      actorType: actor.actorType,
      questionId: question._id,
      questionVersion: question.version || 1,
      subject: question.subject,
      chapter: question.chapter,
      selectedAnswer: String(selectedAnswer || ''),
      isCorrect,
      timeSpentSeconds,
    });

    await awardXP({
      actorId: actor.actorId,
      actorType: actor.actorType,
      action: 'PYQ_ATTEMPT',
      amount: isCorrect ? 10 : 4,
      referenceId: question._id.toString(),
      dedupeKey: `pyq_${question._id}_${new Date().toISOString().slice(0, 10)}`,
    });

    const totalPyqs = await PYQAttempt.countDocuments({ actorId: actor.actorId });
    if (totalPyqs >= 100) {
      await unlockBadge({
        actorId: actor.actorId,
        actorType: actor.actorType,
        badgeKey: 'FIRST_100_PYQS',
        title: 'First 100 PYQs',
        description: 'Attempted 100 previous-year / practice questions on JEEnastics.',
      });
    }

    // Reveal previous mistake ONLY AFTER submission!
    const previousMistake = await Mistake.findOne({
      actorId: actor.actorId,
      questionId: question._id,
    }).sort({ createdAt: -1 });

    let reattemptComparison = null;
    if (previousMistake) {
      const repeatedSameMistake = !isCorrect;
      previousMistake.reattemptHistory.push({
        selectedAnswer: String(selectedAnswer || ''),
        wasCorrect: isCorrect,
        repeatedSameMistake,
        aiComparisonNote: isCorrect
          ? 'Great recovery! You avoided your previous mistake and solved it correctly.'
          : `You missed this again. Previously you recorded: "${previousMistake.category}" — review your note carefully.`,
      });
      if (repeatedSameMistake) {
        previousMistake.recurrenceCount = (previousMistake.recurrenceCount || 1) + 1;
        previousMistake.revisionStatus = 'IN_PROGRESS';
      } else {
        previousMistake.revisionStatus = 'MASTERED';
      }
      await previousMistake.save();

      const rev = await RevisionSchedule.findOne({ actorId: actor.actorId, mistakeId: previousMistake._id });
      if (rev) {
        const next = computeNextRevision({
          stepIndex: rev.stepIndex,
          wasCorrect: isCorrect,
          importance: previousMistake.importance,
          difficulty: question.difficulty,
          repeatedMistakes: previousMistake.recurrenceCount,
        });
        rev.stepIndex = next.stepIndex;
        rev.intervalDays = next.intervalDays;
        rev.nextReviewDate = next.nextReviewDate;
        rev.priority = next.priority;
        rev.status = isCorrect && next.stepIndex >= 3 ? 'COMPLETED' : 'PENDING';
        rev.history.push({ wasCorrect: isCorrect, intervalUsedDays: next.intervalDays, notes: 'Reattempt via PYQ' });
        await rev.save();
      }

      reattemptComparison = {
        hadPreviousMistake: true,
        previousExplanation: previousMistake.studentExplanation,
        previousCategory: previousMistake.category,
        repeatedSameMistake,
        recurrenceCount: previousMistake.recurrenceCount,
        revisionStatus: previousMistake.revisionStatus,
      };
    }

    const res = NextResponse.json({
      isCorrect,
      correctAnswer: question.correctAnswer,
      solution: question.solution,
      importantConcept: question.importantConcept,
      commonApproach: question.commonApproach,
      alternativeSolution: question.alternativeSolution,
      reattemptComparison,
    });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
