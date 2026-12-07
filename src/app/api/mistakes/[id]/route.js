import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import Mistake from '@/models/Mistake';
import RevisionSchedule from '@/models/RevisionSchedule';
import { sanitizeText } from '@/lib/validators';

export async function PATCH(req, { params }) {
  try {
    const actor = await getCurrentActor();
    const { id } = await params;
    const body = await req.json();

    const mistake = await Mistake.findOne({ _id: id, actorId: actor.actorId });
    if (!mistake) return NextResponse.json({ error: 'Mistake not found' }, { status: 404 });

    if (body.studentExplanation) mistake.studentExplanation = sanitizeText(body.studentExplanation);
    if (body.importance) mistake.importance = body.importance;
    if (body.category) mistake.category = body.category;
    if (body.revisionStatus) mistake.revisionStatus = body.revisionStatus;
    await mistake.save();

    return NextResponse.json({ ok: true, mistake });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const actor = await getCurrentActor();
    const { id } = await params;
    await Mistake.deleteOne({ _id: id, actorId: actor.actorId });
    await RevisionSchedule.deleteMany({ mistakeId: id, actorId: actor.actorId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
