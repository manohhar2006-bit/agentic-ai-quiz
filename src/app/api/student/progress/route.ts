import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('session_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await verifyToken(token);
    if (!user || user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const attempts = await db.quizAttempt.findMany({
      where: { userId: user.userId },
      include: {
        subject: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedAttempts = attempts.map(att => ({
      ...att,
      answers: typeof att.answers === 'string' ? JSON.parse(att.answers) : att.answers
    }));

    return NextResponse.json({ attempts: formattedAttempts });
  } catch (error: any) {
    console.error('Student progress fetch API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
