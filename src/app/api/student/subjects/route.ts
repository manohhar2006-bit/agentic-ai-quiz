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

    const subjects = await db.subject.findMany({
      include: {
        _count: {
          select: { questions: true },
        },
        quizAttempts: {
          where: { userId: user.userId },
          orderBy: { score: 'desc' },
          take: 1,
        },
      },
      orderBy: { name: 'asc' },
    });

    const formattedSubjects = subjects.map((sub) => {
      const bestAttempt = sub.quizAttempts[0];
      return {
        id: sub.id,
        name: sub.name,
        description: sub.description,
        questionCount: sub._count.questions,
        highScore: bestAttempt ? bestAttempt.score : null,
        maxScore: bestAttempt ? bestAttempt.maxScore : null,
      };
    });

    return NextResponse.json({ subjects: formattedSubjects });
  } catch (error: any) {
    console.error('Student subjects API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
