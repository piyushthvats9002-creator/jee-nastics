import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Test from '@/models/Test';

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const filter = { status: 'published' };
    if (searchParams.get('examType') && searchParams.get('examType') !== 'All') {
      filter.examType = searchParams.get('examType');
    }
    if (searchParams.get('testType') && searchParams.get('testType') !== 'All') {
      filter.testType = searchParams.get('testType');
    }
    const tests = await Test.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ tests });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
