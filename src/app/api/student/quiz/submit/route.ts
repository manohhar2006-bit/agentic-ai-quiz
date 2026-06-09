import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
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

    const { subjectId, answers } = await req.json(); // answers is { [questionId: string]: 'A'|'B'|'C'|'D' }

    if (!subjectId || !answers) {
      return NextResponse.json({ error: 'Missing subjectId or answers' }, { status: 400 });
    }

    // Retrieve the correct answers from database
    const questions = await db.question.findMany({
      where: { subjectId },
      select: {
        id: true,
        correctAnswer: true,
      },
    });

    if (questions.length === 0) {
      return NextResponse.json({ error: 'No questions found for this subject.' }, { status: 404 });
    }

    let score = 0;
    const maxScore = questions.length;

    // Calculate score
    questions.forEach((question) => {
      const studentAnswer = answers[question.id];
      if (studentAnswer && studentAnswer.toUpperCase() === question.correctAnswer.toUpperCase()) {
        score++;
      }
    });

    // Store the attempt
    const attempt = await db.quizAttempt.create({
      data: {
        userId: user.userId,
        subjectId,
        score,
        maxScore,
        answers: JSON.stringify(answers),
      },
    });

    return NextResponse.json({
      message: 'Quiz evaluated successfully',
      attemptId: attempt.id,
      score,
      maxScore,
    });
  } catch (error: any) {
    console.error('Quiz submit API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
