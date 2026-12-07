import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { Feedback } from '@/models/SupportingModels';
import { feedbackSchema, sanitizeText } from '@/lib/validators';

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid feedback' }, { status: 400 });
    }
    const created = await Feedback.create({
      actorId: actor.actorId,
      name: sanitizeText(parsed.data.name || actor.displayName || 'Student'),
      category: parsed.data.category,
      subject: sanitizeText(parsed.data.subject),
      message: sanitizeText(parsed.data.message),
    });
    return NextResponse.json({ ok: true, id: created._id.toString() }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
