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

async function readCollection(db, candidates) {
  const existingCols = (await db.listCollections().toArray()).map((c) => c.name);
  const match = candidates.find((name) => existingCols.includes(name));
  if (!match) return [];
  const docs = await db.collection(match).find({}).sort({ createdAt: -1 }).toArray();
  return docs.map((d) => ({ ...d, _id: d._id.toString() }));
}

export async function GET() {
  try {
    const actor = await getCurrentActor();
    if (!actor?.isAdmin) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    await ensureDbConnected();
    const db = mongoose.connection.db;

    const [jobs, notes, questions, tests, mindMaps, announcements, feedback] = await Promise.all([
      readCollection(db, ['contentjobs', 'uploadjobs', 'uploadeddocs', 'processingjobs']),
      readCollection(db, ['shortnotes', 'notes']),
      readCollection(db, ['questions', 'pyqs']),
      readCollection(db, ['mocktests', 'tests']),
      readCollection(db, ['mindmaps', 'mind_maps']),
      readCollection(db, ['announcements']),
      readCollection(db, ['feedbacks', 'feedback']),
    ]);

    const stats = {
      totalUploadedDocs: jobs.length,
      totalPublishedNotes: notes.filter((n) => n.status !== 'draft').length,
      totalQuestions: questions.length,
      totalPyqs: questions.filter((q) => q.isAuthenticPYQ || q.year).length,
      totalMockTests: tests.length,
      pendingJobs: jobs.filter((j) => j.status === 'REVIEW' || j.status === 'PENDING').length,
      failedJobs: jobs.filter((j) => j.status === 'FAILED').length,
    };

    return NextResponse.json({
      stats,
      jobs,
      notes,
      questions,
      tests,
      mindMaps,
      announcements,
      feedback,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to load studio' }, { status: 500 });
  }
}