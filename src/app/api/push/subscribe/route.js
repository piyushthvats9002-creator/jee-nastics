import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { isPushConfigured } from '@/lib/push';

export async function GET() {
  return NextResponse.json({
    configured: isPushConfigured(),
    publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
  });
}

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const { subscription } = await req.json();
    actor.record.pushSubscription = subscription;
    actor.record.preferences = { ...actor.record.preferences, browserPushEnabled: Boolean(subscription) };
    await actor.record.save();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
