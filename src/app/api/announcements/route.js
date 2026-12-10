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

export async function GET() {
  try {
    await ensureDbConnected();
    const db = mongoose.connection.db;

    const docs = await db
      .collection('announcements')
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const announcements = docs.map((item) => ({
      _id: item._id.toString(),
      title: item.title || 'Platform Update',
      body: item.body || item.message || '',
      priority: item.priority || 'NORMAL',
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : null,
    }));

    return NextResponse.json({ announcements });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to load announcements', announcements: [] },
      { status: 500 }
    );
  }
}