import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/identity';
import ShortNote from '@/models/ShortNote';

export async function POST(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const body = await req.json();
    if (body._id) {
      const existing = await ShortNote.findById(body._id);
      if (!existing) return NextResponse.json({ error: 'Note not found' }, { status: 404 });
      existing.versionHistory.push({
        version: existing.version,
        title: existing.title,
        contentHTML: existing.contentHTML,
        contentJSON: existing.contentJSON,
        modifiedBy: admin.email || 'admin',
      });
      existing.version += 1;
      existing.title = body.title ?? existing.title;
      existing.subject = body.subject ?? existing.subject;
      existing.chapter = body.chapter ?? existing.chapter;
      existing.topic = body.topic ?? existing.topic;
      existing.contentHTML = body.contentHTML ?? existing.contentHTML;
      existing.contentJSON = body.contentJSON ?? existing.contentJSON;
      existing.status = body.status ?? existing.status;
      await existing.save();
      return NextResponse.json({ ok: true, note: existing });
    }

    const slug = `${body.subject || 'note'}-${body.chapter || 'ch'}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created = await ShortNote.create({
      ...body,
      slug,
      createdBy: admin.email || 'admin',
    });
    return NextResponse.json({ ok: true, note: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    await ShortNote.deleteOne({ _id: searchParams.get('id') });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
