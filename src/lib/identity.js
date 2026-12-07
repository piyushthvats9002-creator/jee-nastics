import { getServerSession } from 'next-auth';
import { authOptions, isAdminEmail } from '@/lib/auth';
import { getOrCreateGuestSession } from '@/lib/guest';
import { connectDB } from '@/lib/db';
import Student from '@/models/Student';

export async function getCurrentActor() {
  await connectDB();
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    const student = await Student.findById(session.user.id);
    if (student) {
      const isAdmin = student.role === 'admin' || isAdminEmail(student.email);
      return {
        actorId: student._id.toString(),
        actorType: 'student',
        displayName: student.displayName || 'JEE Aspirant',
        email: student.email,
        isAdmin,
        record: student,
        signedGuestToken: null,
      };
    }
  }

  const { session: guest, signedToken } = await getOrCreateGuestSession();
  return {
    actorId: guest.guestId,
    actorType: 'guest',
    displayName: guest.displayName || '',
    email: null,
    isAdmin: false,
    record: guest,
    signedGuestToken: signedToken,
  };
}

export async function requireAdmin() {
  const actor = await getCurrentActor();
  if (actor.actorType !== 'student' || !actor.isAdmin) {
    return null;
  }
  return actor;
}
