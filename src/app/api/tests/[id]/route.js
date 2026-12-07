import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Test from '@/models/Test';
import Question from '@/models/Question';

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const test = await Test.findById(id).populate({ path: 'questions', model: Question }).lean();
    if (!test) return NextResponse.json({ error: 'Test not found' }, { status: 404 });

    // Strip answers before submission
    const sanitizedQuestions = (test.questions || []).map((q) => ({
      _id: q._id,
      subject: q.subject,
      chapter: q.chapter,
      topic: q.topic,
      questionType: q.questionType,
      statement: q.statement,
      imageUrl: q.imageUrl,
      options: q.options,
      difficulty: q.difficulty,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
    }));

    return NextResponse.json({ test: { ...test, questions: sanitizedQuestions } });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
