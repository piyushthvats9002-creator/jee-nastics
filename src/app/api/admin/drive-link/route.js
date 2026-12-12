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

function formatDriveUrls(rawUrl = '') {
  const url = String(rawUrl).trim();
  const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (fileIdMatch && fileIdMatch[1]) {
    const id = fileIdMatch[1];
    return {
      viewUrl: `https://drive.google.com/file/d/${id}/view`,
      previewUrl: `https://drive.google.com/file/d/${id}/preview`,
    };
  }
  return { viewUrl: url, previewUrl: url };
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

export async function POST(req) {
  try {
    await ensureDbConnected();
    const body = await req.json();

    const title = String(body.title || '').trim();
    const subject = String(body.subject || 'Physics').trim();
    const chapter = String(body.chapter || 'General').trim();
    const exam = normalizeExam(body.exam || body.category);
    const rawUrl = String(body.driveUrl || body.url || body.fileUrl || '').trim();
    const resourceType = String(body.type || body.resourceType || 'short-note').trim();

    if (!title || !rawUrl) {
      return NextResponse.json(
        { error: 'Title and Google Drive link are required.' },
        { status: 400 }
      );
    }

    const { viewUrl, previewUrl } = formatDriveUrls(rawUrl);
    const db = mongoose.connection.db;
    const collectionName = resourceType === 'mindmap' ? 'mindmaps' : 'notes';

    const doc = {
      title,
      subject,
      chapter,
      exam,
      category: exam,
      section: String(body.section || 'SHORT_NOTES').trim(),
      type: resourceType,
      status: 'published',
      driveUrl: viewUrl,
      fileUrl: viewUrl,
      previewUrl,
      content: String(body.content || '').trim(),
      createdAt: new Date(),
    };

    const result = await db.collection(collectionName).insertOne(doc);

    return NextResponse.json({
      ok: true,
      id: result.insertedId.toString(),
      item: { ...doc, _id: result.insertedId.toString() },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to save Google Drive link.' },
      { status: 500 }
    );
  }
}