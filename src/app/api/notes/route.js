import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';

export const dynamic = 'force-dynamic';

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

export async function GET(req) {
  try {
    await ensureDbConnected();
    const { searchParams } = new URL(req.url);

    const subject = (searchParams.get('subject') || '').trim();
    const rawExam = (searchParams.get('exam') || searchParams.get('category') || '').trim();
    const search = (searchParams.get('search') || '').trim();

    const andConditions = [];

    if (subject && subject !== 'All') {
      andConditions.push({ subject });
    }

    if (rawExam && rawExam !== 'All') {
      const normalizedExam = rawExam.replace(/\s+/g, ' ').trim();
      const targetExams =
        normalizedExam === 'JEE Main' || normalizedExam === 'JEE Advanced'
          ? [normalizedExam, 'JEE Mains + Advanced']
          : [normalizedExam];

      andConditions.push({
        $or: [
          { exam: { $in: targetExams } },
          { category: { $in: targetExams } },
        ],
      });
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      andConditions.push({
        $or: [{ title: regex }, { chapter: regex }, { subject: regex }],
      });
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {};
    const db = mongoose.connection.db;

    const docs = await db
      .collection('notes')
      .find(query)
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const notes = docs.map((item) => ({
      _id: item._id.toString(),
      title: item.title || 'Untitled Note',
      subject: item.subject || 'Physics',
      chapter: item.chapter || 'General',
      exam: item.exam || item.category || 'JEE Mains + Advanced',
      content: item.content || '',
      driveUrl: item.driveUrl || item.fileUrl || '',
      previewUrl: item.previewUrl || item.driveUrl || item.fileUrl || '',
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : null,
    }));

    return NextResponse.json({ notes });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to load notes', notes: [] },
      { status: 500 }
    );
  }
}