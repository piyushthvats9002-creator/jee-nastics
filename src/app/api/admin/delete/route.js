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
};

async function ensureDbConnected() {
  const connectFn = dbModule.default || dbModule.dbConnect || dbModule.connectDB;
  if (typeof connectFn === 'function') {
    await connectFn();
    return;
  }
  if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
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
      const result = await db.collection(colName).deleteOne({ _id: objectId });
      if (result.deletedCount > 0) {
        return NextResponse.json({ ok: true, message: 'Deleted permanently.' });
      }
    }

    return NextResponse.json({ error: 'Item not found.' }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}