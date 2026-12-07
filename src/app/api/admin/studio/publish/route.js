import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';
import { getCurrentActor } from '@/lib/identity';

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

async function resolveCollection(db, candidates, fallback) {
  const cols = (await db.listCollections().toArray()).map((c) => c.name);
  const found = candidates.find((name) => cols.includes(name));
  return db.collection(found || fallback);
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
    const jobsCol = await resolveCollection(
      db,
      ['contentjobs', 'uploadjobs', 'uploadeddocs', 'processingjobs'],
      'contentjobs'
    );

    const objectId = new mongoose.Types.ObjectId(jobId);
    const job = await jobsCol.findOne({ _id: objectId });
    if (!job) {
      return NextResponse.json({ error: 'Review job not found.' }, { status: 404 });
    }

    const draft = editedDraft || job.structuredDraft || {};
    const intendedType = job.intendedType || 'SHORT_NOTES';
    const now = new Date();
    const publishedIds = [];

    if (['SHORT_NOTES', 'DETAILED_NOTES', 'FORMULA_SHEET'].includes(intendedType)) {
      const notesCol = await resolveCollection(db, ['shortnotes', 'notes'], 'shortnotes');
      const fullContent = draft.contentHTML || draft.content || job.rawText || '';

      const noteDoc = {
        title: draft.title || job.chapter || job.filename || 'Untitled Note',
        subject: draft.subject || job.subject || 'Physics',
        classLevel: draft.classLevel || job.classLevel || 'Class 11',
        chapter: draft.chapter || job.chapter || 'General',
        topic: draft.topic || job.topic || '',
        examType: draft.examType || job.examType || 'JEE_MAIN',
        noteType: intendedType,
        contentHTML: fullContent,
        formulas: Array.isArray(draft.formulas) ? draft.formulas : [],
        status: publishNow ? 'published' : 'draft',
        version: 1,
        createdAt: now,
        updatedAt: now,
      };

      const inserted = await notesCol.insertOne(noteDoc);
      publishedIds.push(inserted.insertedId.toString());
    } else if (['PYQ_BANK', 'PRACTICE_BANK'].includes(intendedType) && Array.isArray(draft.questions)) {
      const qCol = await resolveCollection(db, ['questions', 'pyqs'], 'questions');
      if (draft.questions.length > 0) {
        const docs = draft.questions.map((q) => ({
          ...q,
          subject: q.subject || job.subject || 'Physics',
          chapter: q.chapter || job.chapter || 'General',
          examType: q.examType || job.examType || 'JEE_MAIN',
          status: publishNow ? 'published' : 'draft',
          createdAt: now,
          updatedAt: now,
        }));
        const res = await qCol.insertMany(docs);
        publishedIds.push(...Object.values(res.insertedIds).map((id) => id.toString()));
      }
    } else if (intendedType === 'MIND_MAP') {
      const mmCol = await resolveCollection(db, ['mindmaps', 'mind_maps'], 'mindmaps');
      const inserted = await mmCol.insertOne({
        title: draft.title || job.chapter || 'Mind Map',
        subject: draft.subject || job.subject || 'Physics',
        chapter: draft.chapter || job.chapter || 'General',
        nodes: draft.nodes || [],
        edges: draft.edges || [],
        status: publishNow ? 'published' : 'draft',
        createdAt: now,
        updatedAt: now,
      });
      publishedIds.push(inserted.insertedId.toString());
    }

    await jobsCol.updateOne(
      { _id: objectId },
      {
        $set: {
          status: publishNow ? 'PUBLISHED' : 'DRAFT',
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