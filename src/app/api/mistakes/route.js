import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import Mistake from '@/models/Mistake';
import Question from '@/models/Question';
import RevisionSchedule from '@/models/RevisionSchedule';
import { mistakeCreateSchema, sanitizeText } from '@/lib/validators';
import { analyzeStudentMistake } from '@/lib/ai';
import { computeNextRevision } from '@/lib/revision';
import { awardXP, unlockBadge } from '@/lib/gamification';

export async function GET(req) {
  try {
    const actor = await getCurrentActor();
    const { searchParams } = new URL(req.url);
    const filter = { actorId: actor.actorId };

    if (searchParams.get('subject') && searchParams.get('subject') !== 'All') filter.subject = searchParams.get('subject');
    if (searchParams.get('importance') && searchParams.get('importance') !== 'All') filter.importance = searchParams.get('importance');
    if (searchParams.get('chapter')) filter.chapter = { $regex: searchParams.get('chapter'), $options: 'i' };
    if (searchParams.get('search')) {
      const q = searchParams.get('search');
      filter.$or = [
        { studentExplanation: { $regex: q, $options: 'i' } },
        { chapter: { $regex: q, $options: 'i' } },
        { questionSnapshot: { $regex: q, $options: 'i' } },
      ];
    }

    const mistakes = await Mistake.find(filter)
      .populate({ path: 'questionId', model: Question })
      .sort({ createdAt: -1 })
      .lean();

    const res = NextResponse.json({ mistakes });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const body = await req.json();
    const parsed = mistakeCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid mistake entry' }, { status: 400 });
    }

    const question = await Question.findById(parsed.data.questionId);
    if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 });

    const cleanExplanation = sanitizeText(parsed.data.studentExplanation);
    const aiAnalysis = await analyzeStudentMistake({
      question: question.statement,
      solution: question.solution,
      studentExplanation: cleanExplanation,
      category: parsed.data.category,
    });

    const existing = await Mistake.findOne({ actorId: actor.actorId, questionId: question._id });
    let mistake;
    if (existing) {
      existing.studentExplanation = cleanExplanation;
      existing.category = parsed.data.category;
      existing.importance = parsed.data.importance;
      existing.aiAnalysis = aiAnalysis;
      existing.recurrenceCount = (existing.recurrenceCount || 1) + 1;
      existing.revisionStatus = 'PENDING';
      mistake = await existing.save();
    } else {
      mistake = await Mistake.create({
        actorId: actor.actorId,
        actorType: actor.actorType,
        questionId: question._id,
        questionVersion: question.version || 1,
        subject: question.subject,
        chapter: question.chapter,
        topic: question.topic || 'General',
        sourceType: parsed.data.sourceType,
        questionSnapshot: question.statement,
        studentExplanation: cleanExplanation,
        category: parsed.data.category,
        importance: parsed.data.importance,
        aiAnalysis,
      });
    }

    // Automatically schedule Smart Revision
    const revPlan = computeNextRevision({
      stepIndex: 0,
      wasCorrect: false,
      importance: parsed.data.importance,
      difficulty: question.difficulty,
      repeatedMistakes: mistake.recurrenceCount - 1,
    });

    await RevisionSchedule.findOneAndUpdate(
      { actorId: actor.actorId, mistakeId: mistake._id },
      {
        $set: {
          actorId: actor.actorId,
          actorType: actor.actorType,
          mistakeId: mistake._id,
          questionId: question._id,
          subject: question.subject,
          chapter: question.chapter,
          topic: question.topic || 'General',
          priority: revPlan.priority,
          stepIndex: revPlan.stepIndex,
          intervalDays: revPlan.intervalDays,
          nextReviewDate: revPlan.nextReviewDate,
          status: 'PENDING',
        },
      },
      { upsert: true, new: true }
    );

    await awardXP({
      actorId: actor.actorId,
      actorType: actor.actorType,
      action: 'MISTAKE_RECORDED',
      amount: 15,
      referenceId: mistake._id.toString(),
      dedupeKey: `mistake_${mistake._id}_${new Date().toISOString().slice(0, 10)}`,
    });

    const count = await Mistake.countDocuments({ actorId: actor.actorId });
    if (count >= 10) {
      await unlockBadge({
        actorId: actor.actorId,
        actorType: actor.actorType,
        badgeKey: 'MISTAKE_MASTER',
        title: 'Mistake Master',
        description: 'Recorded and analyzed 10 mistakes in your personal Mistake Notebook.',
      });
    }

    const res = NextResponse.json({ mistake, nextRevisionDate: revPlan.nextReviewDate }, { status: 201 });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
