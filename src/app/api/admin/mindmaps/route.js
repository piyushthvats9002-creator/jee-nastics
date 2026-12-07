import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import MindMap from '@/models/MindMap';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const body = await req.json();
    if (body._id) {
      const updated = await MindMap.findByIdAndUpdate(body._id, { ...body, $inc: { version: 1 } }, { new: true });
      return NextResponse.json({ ok: true, mindMap: updated });
    }
    const created = await MindMap.create({ ...body, createdBy: admin.email || 'admin' });
    return NextResponse.json({ ok: true, mindMap: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
