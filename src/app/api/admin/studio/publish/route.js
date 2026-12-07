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

async function getCollectionByCandidates(db, candidates, fallback) {
  const cols = (await db.listCollections().toArray()).map((c) => c.name);
  const match = candidates.find((name) => cols.includes(name));
  return db.collection(match || fallback);
}

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    if (!actor?.isAdmin) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const { jobId, editedDraft, publishNow = true } = await req.json();
    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ error: 'Valid jobId is required.' }, { status: 400 });
    }

    await ensureDbConnected();
    const db = mongoose.connection.db;
    const jobsCol = await getCollectionByCandidates(
      db,
      ['contentjobs', 'uploadjobs', 'uploadeddocs', 'processingjobs'],
      'contentjobs'
    );

    const jobObjectId = new mongoose.Types.ObjectId(jobId);
    const job = await jobsCol.findOne({ _id: jobObjectId });
    if (!job) {
      return NextResponse.json({ error: 'Upload job not found.' }, { status: 404 });
    }

    const draft = editedDraft || job.structuredDraft || {};
    const status = publishNow ? 'published' : 'draft';
    const now = new Date();
    const publishedIds = [];

    if (['SHORT_NOTES', 'DETAILED_NOTES', 'FORMULA_SHEET'].includes(job.intendedType)) {
      const notesCol = await getCollectionByCandidates(db, ['shortnotes', 'notes'], 'shortnotes');
      const noteDoc = {
        title: draft.title || job.filename || `${job.chapter} Notes`,
        subject: draft.subject || job.subject || 'Physics',
        classLevel: draft.classLevel || job.classLevel || 'Class 11',
        chapter: draft.chapter || job.chapter || 'General',
        topic: draft.topic || job.topic || '',
        examType: draft.examType || job.examType || 'JEE_MAIN',
        contentHTML: draft.contentHTML || draft.rawText || job.rawText || '',
        formulas: Array.isArray(draft.formulas) ? draft.formulas : [],
        version: 1,
        status,
        createdAt: now,
        updatedAt: now,
      };
      const res = await notesCol.insertOne(noteDoc);
      publishedIds.push(res.insertedId.toString());
    } else if (Array.isArray(draft.questions) && draft.questions.length > 0) {
      const qCol = await getCollectionByCandidates(db, ['questions', 'pyqs'], 'questions');
      const docs = draft.questions.map((q) => ({
        ...q,
        subject: q.subject || job.subject || 'Physics',
        chapter: q.chapter || job.chapter || 'General',
        examType: q.examType || job.examType || 'JEE_MAIN',
        status,
        createdAt: now,
        updatedAt: now,
      }));
      const res = await qCol.insertMany(docs);
      publishedIds.push(...Object.values(res.insertedIds).map((id) => id.toString()));
    } else if (job.intendedType === 'MIND_MAP') {
      const mmCol = await getCollectionByCandidates(db, ['mindmaps', 'mind_maps'], 'mindmaps');
      const res = await mmCol.insertOne({
        title: draft.title || job.chapter || 'Mind Map',
        subject: draft.subject || job.subject || 'Physics',
        chapter: draft.chapter || job.chapter || 'General',
        nodes: draft.nodes || [],
        edges: draft.edges || [],
        status,
        createdAt: now,
        updatedAt: now,
      });
      publishedIds.push(res.insertedId.toString());
    }

    await jobsCol.updateOne(
      { _id: jobObjectId },
      {
        $set: {
          status: 'PUBLISHED',
          structuredDraft: draft,
          publishedIds,
          updatedAt: now,
        },
      }
    );

    return NextResponse.json({ ok: true, publishedIds });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Publish failed' }, { status: 500 });
  }
}