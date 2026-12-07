import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getCurrentActor } from '@/lib/identity';

export async function PATCH(req) {
  try {
    const actor = await getCurrentActor();
    if (actor.actorType !== 'student') {
      return NextResponse.json({ error: 'Only registered accounts have a password.' }, { status: 400 });
    }

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
    }

    const valid = await bcrypt.compare(currentPassword, actor.record.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }

    actor.record.passwordHash = await bcrypt.hash(newPassword, 12);
    await actor.record.save();
    return NextResponse.json({ ok: true, message: 'Password updated successfully!' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}