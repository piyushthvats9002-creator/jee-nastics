import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import RevisionSchedule from '@/models/RevisionSchedule';
import Mistake from '@/models/Mistake';
import { computeNextRevision } from '@/lib/revision';
import { awardXP } from '@/lib/gamification';

export async function PATCH(req, { params }) {
  try {
    const actor = await getCurrentActor();
    const { id } = await params;
    const { action, newDate, wasCorrect = true } = await req.json();

    const rev = await RevisionSchedule.findOne({ _id: id, actorId: actor.actorId });
    if (!rev) return NextResponse.json({ error: 'Revision task not found' }, { status: 404 });

    if (action === 'RESCHEDULE' && newDate) {
      rev.nextReviewDate = new Date(newDate);
      rev.status = 'PENDING';
      await rev.save();
      return NextResponse.json({ ok: true, revision: rev });
    }

    const mistake = await Mistake.findById(rev.mistakeId);
    const next = computeNextRevision({
      stepIndex: rev.stepIndex,
      wasCorrect,
      importance: mistake?.importance || 'NORMAL',
      repeatedMistakes: mistake?.recurrenceCount || 0,
    });

    rev.stepIndex = next.stepIndex;
    rev.intervalDays = next.intervalDays;
    rev.nextReviewDate = next.nextReviewDate;
    rev.priority = next.priority;
    rev.status = wasCorrect && action === 'COMPLETE_FINAL' ? 'COMPLETED' : 'PENDING';
    rev.history.push({ wasCorrect, intervalUsedDays: next.intervalDays, notes: action || 'Reviewed' });
    await rev.save();

    if (mistake) {
      mistake.revisionStatus = wasCorrect ? 'MASTERED' : 'IN_PROGRESS';
      await mistake.save();
    }

    await awardXP({
      actorId: actor.actorId,
      actorType: actor.actorType,
      action: 'REVISION_COMPLETED',
      amount: wasCorrect ? 20 : 8,
      referenceId: rev._id.toString(),
      dedupeKey: `rev_${rev._id}_${new Date().toISOString().slice(0, 10)}`,
    });

    return NextResponse.json({ ok: true, revision: rev });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
