import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Course } from '@/models/SupportingModels';

export async function GET() {
  try {
    await connectDB();
    const courses = await Course.find({ status: 'published' }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ courses });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
