import { NextResponse } from 'next/server';
import { getCurrentActor } from '@/lib/identity';
import { attachGuestCookie } from '@/lib/guest';
import { Bookmark } from '@/models/SupportingModels';

export async function GET() {
  try {
    const actor = await getCurrentActor();
    const bookmarks = await Bookmark.find({ actorId: actor.actorId }).sort({ createdAt: -1 }).lean();
    const res = NextResponse.json({ bookmarks });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const actor = await getCurrentActor();
    const { itemType, itemId, title, subject = '', chapter = '' } = await req.json();
    const existing = await Bookmark.findOne({ actorId: actor.actorId, itemType, itemId });
    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      return NextResponse.json({ bookmarked: false });
    }
    const created = await Bookmark.create({
      actorId: actor.actorId,
      actorType: actor.actorType,
      itemType,
      itemId,
      title,
      subject,
      chapter,
    });
    const res = NextResponse.json({ bookmarked: true, bookmark: created });
    if (actor.signedGuestToken) attachGuestCookie(res, actor.signedGuestToken);
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
