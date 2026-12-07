import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { Notification } from '@/models/SupportingModels';

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const notifications = await Notification.find({ actorId: actor.actorId }).sort({ createdAt: -1 }).limit(30).lean();
    return NextResponse.json({ notifications });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH() {
  try {
    const actor = await getCurrentActor();
    await Notification.updateMany({ actorId: actor.actorId, isRead: false }, { $set: { isRead: true } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
