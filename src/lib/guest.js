import crypto from 'crypto';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db';
import GuestSession from '@/models/GuestSession';

export const GUEST_COOKIE_NAME = 'jeenastics_guest';

function getSecret() {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || 'dev-fallback-secret-change-me';
}

export function signGuestId(guestId) {
  const sig = crypto.createHmac('sha256', getSecret()).update(guestId).digest('hex');
  return `${guestId}.${sig}`;
}

export function verifyGuestToken(token) {
  if (!token || !token.includes('.')) return null;
  const [guestId, sig] = token.split('.');
  if (!guestId || !sig) return null;
  const expected = crypto.createHmac('sha256', getSecret()).update(guestId).digest('hex');
  try {
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length) return null;
    return crypto.timingSafeEqual(a, b) ? guestId : null;
  } catch {
    return null;
  }
}

export async function getOrCreateGuestSession() {
  await connectDB();
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  let guestId = verifyGuestToken(existingToken);

  if (guestId) {
    const existing = await GuestSession.findOneAndUpdate(
      { guestId },
      { $set: { lastActiveAt: new Date() } },
      { new: true }
    );
    if (existing) {
      return { session: existing, isNew: false, signedToken: existingToken };
    }
  }

  guestId = `guest_${crypto.randomUUID()}`;
  const created = await GuestSession.create({ guestId, displayName: '' });
  const signedToken = signGuestId(guestId);
  return { session: created, isNew: true, signedToken };
}

export function attachGuestCookie(response, signedToken) {
  response.cookies.set(GUEST_COOKIE_NAME, signedToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 180 * 24 * 60 * 60,
  });
  return response;
}
