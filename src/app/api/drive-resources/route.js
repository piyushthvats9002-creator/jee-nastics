import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';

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

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const section = searchParams.get('section');

    await ensureDbConnected();
    const db = mongoose.connection.db;

    const query = section ? { section } : {};
    const docs = await db
      .collection('driveresources')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const resources = docs.map((d) => ({
      ...d,
      _id: d._id.toString(),
    }));

    return NextResponse.json({ resources });
  } catch (err) {
    return NextResponse.json({ error: err.message, resources: [] }, { status: 500 });
  }
}