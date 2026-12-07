import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import { Announcement } from '@/models/SupportingModels';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const body = await req.json();
    const created = await Announcement.create({ ...body, createdBy: admin.email || 'admin' });
    return NextResponse.json({ ok: true, announcement: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
