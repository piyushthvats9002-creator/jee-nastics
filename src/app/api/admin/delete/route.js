import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';
import { getCurrentActor } from '@/lib/identity';

const COLLECTION_CANDIDATES = {
  note: ['shortnotes', 'notes'],
  question: ['questions', 'pyqs'],
  test: ['mocktests', 'tests'],
  mindmap: ['mindmaps', 'mind_maps'],
  announcement: ['announcements'],
  doc: ['uploadeddocs', 'contentjobs', 'uploadjobs', 'documents'],
  feedback: ['feedbacks', 'feedback'],
  driveresource: ['driveresources'],
  course: ['courses'],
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

export async function DELETE(req) {
  try {
    const actor = await getCurrentActor();
    if (!actor?.isAdmin) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const { type, id } = await req.json();
    const candidates = COLLECTION_CANDIDATES[type];

    if (!candidates || !id) {
      return NextResponse.json({ error: 'Invalid item type or ID.' }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid item ID format.' }, { status: 400 });
    }

    await ensureDbConnected();
    const db = mongoose.connection.db;
    const objectId = new mongoose.Types.ObjectId(id);

    for (const colName of candidates) {
      const existing = await db.collection(colName).findOne({ _id: objectId });
      if (!existing) continue;

      const result = await db.collection(colName).deleteOne({ _id: objectId });
      if (result.deletedCount > 0) {
        if (type === 'driveresource' && existing.driveFileId) {
          const remaining = await db
            .collection('driveresources')
            .countDocuments({ driveFileId: existing.driveFileId });
          if (remaining === 0) {
            await db.collection('shortnotes').deleteMany({ driveFileId: existing.driveFileId });
            await db.collection('notes').deleteMany({ driveFileId: existing.driveFileId });
          }
        } else if (type === 'note' && existing.driveFileId) {
          await db.collection('driveresources').deleteMany({ driveFileId: existing.driveFileId });
        }

        return NextResponse.json({ ok: true, message: 'Deleted permanently.' });
      }
    }

    return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}