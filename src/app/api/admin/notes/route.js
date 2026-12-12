import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';

const ALLOWED_EXAMS = ['JEE Main', 'JEE Advanced', 'JEE Mains + Advanced'];

function normalizeExam(raw = '') {
  const cleaned = String(raw).replace(/\s+/g, ' ').trim();
  const match = ALLOWED_EXAMS.find(
    (item) => item.toLowerCase() === cleaned.toLowerCase()
  );
  return match || 'JEE Mains + Advanced';
}

async function ensureDbConnected() {
  if (mongoose.connection.readyState >= 1) return;
  const connectFn = Object.values(dbModule).find((v) => typeof v === 'function');
  if (connectFn) {
    await connectFn();
    return;
  }
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
  }
}

export async function GET() {
  try {
    await ensureDbConnected();
    const db = mongoose.connection.db;
    const docs = await db
      .collection('notes')
      .find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const notes = docs.map((n) => ({
      ...n,
      _id: n._id.toString(),
      exam: n.exam || n.category || 'JEE Mains + Advanced',
      status: n.status || 'published',
    }));

    return NextResponse.json({ notes });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch notes', notes: [] },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await ensureDbConnected();
    const body = await req.json();

    const title = String(body.title || '').trim();
    const subject = String(body.subject || 'Physics').trim();
    const chapter = String(body.chapter || 'General').trim();
    const exam = normalizeExam(body.exam || body.category);
    const content = String(body.content || body.contentHTML || '').trim();
    const driveUrl = String(body.driveUrl || body.fileUrl || '').trim();

    if (!title || (!content && !driveUrl)) {
      return NextResponse.json(
        { error: 'Please provide a title and either note content or a Google Drive link.' },
        { status: 400 }
      );
    }

    const db = mongoose.connection.db;
    const doc = {
      title,
      subject,
      chapter,
      exam,
      category: exam,
      type: 'short-note',
      status: body.status || 'published',
      content,
      contentHTML: String(body.contentHTML || content).trim(),
      driveUrl,
      fileUrl: driveUrl,
      createdAt: new Date(),
    };

    const result = await db.collection('notes').insertOne(doc);

    return NextResponse.json({
      ok: true,
      id: result.insertedId.toString(),
      note: { ...doc, _id: result.insertedId.toString() },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to publish note.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await ensureDbConnected();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Valid note ID is required.' }, { status: 400 });
    }

    const db = mongoose.connection.db;
    await db.collection('notes').deleteOne({ _id: new mongoose.Types.ObjectId(id) });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to delete note.' },
      { status: 500 }
    );
  }
}