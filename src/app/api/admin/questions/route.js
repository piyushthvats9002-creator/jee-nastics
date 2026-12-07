import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import Question from '@/models/Question';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const body = await req.json();
    if (Array.isArray(body.questions)) {
      const docs = body.questions.map((q) => ({
        ...q,
        answerVerified: Boolean(q.correctAnswer),
        createdBy: admin.email || 'admin',
      }));
      const inserted = await Question.insertMany(docs);
      return NextResponse.json({ ok: true, count: inserted.length }, { status: 201 });
    }

    if (body._id) {
      const existing = await Question.findById(body._id);
      if (!existing) return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      existing.versionHistory.push({
        version: existing.version,
        statement: existing.statement,
        options: existing.options,
        correctAnswer: existing.correctAnswer,
        solution: existing.solution,
        modifiedBy: admin.email || 'admin',
      });
      existing.version += 1;
      Object.assign(existing, body, { version: existing.version });
      await existing.save();
      return NextResponse.json({ ok: true, question: existing });
    }

    const created = await Question.create({
      ...body,
      answerVerified: Boolean(body.correctAnswer),
      createdBy: admin.email || 'admin',
    });
    return NextResponse.json({ ok: true, question: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    await Question.deleteOne({ _id: searchParams.get('id') });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
