import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';

export const dynamic = 'force-dynamic';

const SECTION_LABELS = {
  SHORT_NOTES: 'Short Notes',
  DETAILED_NOTES: 'Detailed Notes',
  FORMULA_SHEET: 'Formula Sheets',
  PYQS: 'PYQs',
  MOCK_TESTS: 'Mock Tests',
  MIND_MAPS: 'Mind Maps',
  COURSES: 'Courses',
};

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
    const existingCols = (await db.listCollections().toArray()).map((c) => c.name);

    const rawDocs = [];

    if (existingCols.includes('driveresources')) {
      const docs = await db.collection('driveresources').find({}).limit(250).toArray();
      rawDocs.push(...docs);
    }

    for (const colName of ['notes', 'shortnotes', 'mindmaps']) {
      if (existingCols.includes(colName)) {
        const docs = await db
          .collection(colName)
          .find({
            $or: [
              { driveUrl: { $exists: true, $ne: '' } },
              { fileUrl: { $exists: true, $ne: '' } },
              { url: { $exists: true, $ne: '' } },
            ],
          })
          .limit(250)
          .toArray();
        rawDocs.push(...docs);
      }
    }

    const seenIds = new Set();
    const resources = [];

    for (const item of rawDocs) {
      const id = String(item._id);
      if (seenIds.has(id)) continue;

      const driveUrl = String(item.driveUrl || item.fileUrl || item.url || '').trim();
      if (!driveUrl) continue;

      seenIds.add(id);
      const sectionKey = String(item.section || 'SHORT_NOTES').trim();

      resources.push({
        _id: id,
        title: item.title || item.filename || 'Untitled Drive Resource',
        section: sectionKey,
        sectionLabel: SECTION_LABELS[sectionKey] || sectionKey || 'Short Notes',
        subject: item.subject || 'Physics',
        chapter: item.chapter || 'General',
        exam: item.exam || item.category || 'JEE Mains + Advanced',
        driveUrl,
        description: String(item.description || item.content || '').trim(),
        createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : null,
      });
    }

    resources.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );

    return NextResponse.json({
      resources,
      driveResources: resources,
      items: resources,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to load Google Drive links', resources: [] },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await ensureDbConnected();
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch {
        // Ignore empty body
      }
    }

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Valid resource ID is required.' }, { status: 400 });
    }

    const db = mongoose.connection.db;
    const objectId = new mongoose.Types.ObjectId(id);
    const existingCols = (await db.listCollections().toArray()).map((c) => c.name);

    for (const colName of ['driveresources', 'notes', 'shortnotes', 'mindmaps']) {
      if (existingCols.includes(colName)) {
        await db.collection(colName).deleteOne({ _id: objectId });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to delete Google Drive resource.' },
      { status: 500 }
    );
  }
}