import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Question from '@/models/Question';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import { PYQAttempt } from '@/models/SupportingModels';

export async function GET(req) {
  try {
    await connectDB();
    const actor = await getCurrentActor();
    const { searchParams } = new URL(req.url);

    const filter = { status: 'published' };
    if (searchParams.get('subject') && searchParams.get('subject') !== 'All') {
      filter.subject = searchParams.get('subject');
    }
    if (searchParams.get('examType') && searchParams.get('examType') !== 'All') {
      filter.examType = searchParams.get('examType');
    }
    if (searchParams.get('chapter') && searchParams.get('chapter') !== 'All') {
      filter.chapter = searchParams.get('chapter');
    }
    if (searchParams.get('difficulty') && searchParams.get('difficulty') !== 'All') {
      filter.difficulty = searchParams.get('difficulty');
    }
    if (searchParams.get('year')) {
      filter.year = Number(searchParams.get('year'));
    }

    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 25)));

    const [questions, total, myAttempts] = await Promise.all([
      Question.find(filter)
        .sort({ year: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Question.countDocuments(filter),
      PYQAttempt.find({ actorId: actor.actorId }).select('questionId isCorrect selectedAnswer').lean(),
    ]);

    const attemptMap = {};
    myAttempts.forEach((a) => {
      attemptMap[a.questionId.toString()] = { isCorrect: a.isCorrect, selectedAnswer: a.selectedAnswer };
    });

    const res = NextResponse.json({
      questions,
      total,
      page,
      attemptMap,
    });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
