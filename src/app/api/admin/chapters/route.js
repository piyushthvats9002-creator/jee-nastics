import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import Chapter from '@/models/Chapter';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const body = await req.json();
    const slug = `${body.subject}-${body.name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const chapter = await Chapter.findOneAndUpdate(
      { slug },
      { ...body, slug },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true, chapter }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
