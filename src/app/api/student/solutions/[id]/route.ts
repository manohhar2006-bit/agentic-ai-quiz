import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, { params }: RouteContext) {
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

    const { id } = await params;

    const subject = await db.subject.findUnique({
      where: { id },
      include: {
        questions: {
          select: {
            id: true,
            text: true,
            options: true,
            correctAnswer: true,
            explanation: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!subject) {
      return NextResponse.json({ error: 'Subject not found' }, { status: 404 });
    }

    // Get the student's latest attempt for this subject to overlay their choices on the UI
    const lastAttempt = await db.quizAttempt.findFirst({
      where: {
        userId: user.userId,
        subjectId: id,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedQuestions = subject.questions.map(q => ({
      ...q,
      options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
    }));

    let formattedAttempt = null;
    if (lastAttempt) {
      formattedAttempt = {
        ...lastAttempt,
        answers: typeof lastAttempt.answers === 'string' ? JSON.parse(lastAttempt.answers) : lastAttempt.answers
      };
    }

    return NextResponse.json({
      subject: {
        id: subject.id,
        name: subject.name,
        description: subject.description,
      },
      questions: formattedQuestions,
      lastAttempt: formattedAttempt,
    });
  } catch (error: any) {
    console.error('Solutions GET API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
