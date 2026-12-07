import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';
import { getCurrentActor } from '@/lib/identity';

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

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Note ID is required', note: null }, { status: 400 });
    }

    await ensureDbConnected();
    const db = mongoose.connection.db;

    const queries = [{ _id: id }];
    if (mongoose.Types.ObjectId.isValid(id)) {
      queries.unshift({ _id: new mongoose.Types.ObjectId(id) });
    }

    const collections = ['shortnotes', 'notes', 'driveresources'];
    for (const colName of collections) {
      for (const q of queries) {
        const doc = await db.collection(colName).findOne(q);
        if (doc) {
          return NextResponse.json({
            note: {
              ...doc,
              _id: doc._id.toString(),
            },
          });
        }
      }
    }

    return NextResponse.json({ error: 'Note not found', note: null }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message, note: null }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const actor = await getCurrentActor();
    if (!actor?.isAdmin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { id } = await params;
    await ensureDbConnected();
    const db = mongoose.connection.db;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    const objectId = new mongoose.Types.ObjectId(id);
    const res1 = await db.collection('shortnotes').deleteOne({ _id: objectId });
    const res2 = await db.collection('notes').deleteOne({ _id: objectId });

    if (res1.deletedCount === 0 && res2.deletedCount === 0) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message: 'Note deleted' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}