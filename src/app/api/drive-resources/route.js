import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import * as dbModule from '@/lib/db';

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