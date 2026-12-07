import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';
import { getCurrentActor } from '@/lib/identity';
import { parseGoogleDriveLink } from '@/lib/googleDrive';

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
    const actor = await getCurrentActor();
    if (!actor?.isAdmin) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      driveUrl,
      section = 'SHORT_NOTES',
      subject = 'Physics',
      chapter = 'General',
      examType = 'JEE_MAIN',
      description = '',
    } = body;

    if (!title?.trim() || !driveUrl?.trim()) {
      return NextResponse.json({ error: 'Title and Google Drive link are required.' }, { status: 400 });
    }

    const parsed = parseGoogleDriveLink(driveUrl);
    if (!parsed) {
      return NextResponse.json(
        {
          error:
            'Invalid Google Drive link. Paste a valid file share URL (e.g. https://drive.google.com/file/d/.../view).',
        },
        { status: 400 }
      );
    }

    await ensureDbConnected();
    const db = mongoose.connection.db;
    const now = new Date();

    const resourceDoc = {
      title: title.trim(),
      section,
      subject,
      chapter: chapter.trim() || 'General',
      examType,
      description: description.trim(),
      driveUrl: parsed.viewUrl,
      driveFileId: parsed.fileId,
      drivePreviewUrl: parsed.previewUrl,
      driveDownloadUrl: parsed.downloadUrl,
      status: 'published',
    };

    await db.collection('driveresources').updateOne(
      { driveFileId: parsed.fileId, section },
      {
        $set: { ...resourceDoc, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    if (['SHORT_NOTES', 'DETAILED_NOTES', 'FORMULA_SHEET'].includes(section)) {
      const cols = (await db.listCollections().toArray()).map((c) => c.name);
      const notesColName = cols.includes('shortnotes') ? 'shortnotes' : 'notes';
      await db.collection(notesColName).updateOne(
        { driveFileId: parsed.fileId },
        {
          $set: {
            title: title.trim(),
            subject,
            chapter: chapter.trim() || 'General',
            examType,
            category: section,
            driveUrl: parsed.viewUrl,
            driveFileId: parsed.fileId,
            drivePreviewUrl: parsed.previewUrl,
            driveDownloadUrl: parsed.downloadUrl,
            contentHTML: description.trim(),
            formulas: [],
            version: 1,
            status: 'published',
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to save Google Drive link' }, { status: 500 });
  }
}