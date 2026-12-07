import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import Test from '@/models/Test';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const body = await req.json();
    const created = await Test.create({ ...body, createdBy: admin.email || 'admin' });
    return NextResponse.json({ ok: true, test: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
