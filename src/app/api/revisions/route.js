import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import RevisionSchedule from '@/models/RevisionSchedule';
import Question from '@/models/Question';
import Mistake from '@/models/Mistake';

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const revisions = await RevisionSchedule.find({ actorId: actor.actorId })
      .populate({ path: 'questionId', model: Question })
      .populate({ path: 'mistakeId', model: Mistake })
      .sort({ nextReviewDate: 1 })
      .lean();

    const now = new Date();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const dueToday = revisions.filter((r) => r.status !== 'COMPLETED' && new Date(r.nextReviewDate) <= endOfToday);
    const upcoming = revisions.filter((r) => r.status !== 'COMPLETED' && new Date(r.nextReviewDate) > endOfToday);
    const completed = revisions.filter((r) => r.status === 'COMPLETED');

    const res = NextResponse.json({ dueToday, upcoming, completed });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
