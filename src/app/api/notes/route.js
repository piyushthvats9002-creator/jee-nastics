import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ShortNote from '@/models/ShortNote';

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const filter = { status: 'published' };
    if (searchParams.get('subject') && searchParams.get('subject') !== 'All') filter.subject = searchParams.get('subject');
    if (searchParams.get('chapter')) filter.chapter = { $regex: searchParams.get('chapter'), $options: 'i' };
    if (searchParams.get('search')) {
      const q = searchParams.get('search');
      filter.$or = [{ title: { $regex: q, $options: 'i' } }, { chapter: { $regex: q, $options: 'i' } }];
    }
    const notes = await ShortNote.find(filter).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ notes });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
