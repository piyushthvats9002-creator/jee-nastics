import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { StudySession } from '@/models/SupportingModels';
import { awardXP } from '@/lib/gamification';

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const { subject = 'Mixed', chapter = '', durationMinutes = 25, activityType = 'PYQ', completedItems = 0 } = await req.json();
    const session = await StudySession.create({
      actorId: actor.actorId,
      subject,
      chapter,
      durationMinutes: Math.max(1, Math.min(360, Number(durationMinutes))),
      activityType,
      completedItems: Number(completedItems || 0),
    });
    await awardXP({
      actorId: actor.actorId,
      actorType: actor.actorType,
      action: 'STUDY_SESSION',
      amount: Math.min(30, Math.max(5, Math.floor(durationMinutes / 5) * 3)),
      referenceId: session._id.toString(),
      dedupeKey: `study_${new Date().toISOString().slice(0, 13)}`,
    });
    return NextResponse.json({ ok: true, session }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
