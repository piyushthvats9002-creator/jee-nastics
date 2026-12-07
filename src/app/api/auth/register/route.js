import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import Student from '@/models/Student';
import { isAdminEmail } from '@/lib/auth';
import { registerSchema, sanitizeText } from '@/lib/validators';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'local';
    if (!checkRateLimit(`register:${ip}`, 10, 60_000).allowed) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase().trim();
    const existing = await Student.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const role = isAdminEmail(email) ? 'admin' : 'student';
    const student = await Student.create({
      email,
      passwordHash,
      displayName: sanitizeText(parsed.data.displayName || 'JEE Aspirant'),
      role,
    });

    return NextResponse.json(
      { ok: true, id: student._id.toString(), displayName: student.displayName, role: student.role },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 500 });
  }
}
