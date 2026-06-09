import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  try {
    const cookieStore = cookies();
    const token = (await cookieStore).get('session_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const user = await verifyToken(token);
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get('subjectId');

    // Fetch all subjects for the filter dropdown
    const subjects = await db.subject.findMany({
      orderBy: { name: 'asc' },
    });

    const filter = subjectId ? { subjectId } : {};
    
    // Fetch questions matching filter
    const questions = await db.question.findMany({
      where: filter,
      include: {
        subject: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedQuestions = questions.map(q => ({
      ...q,
      options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
    }));

    return NextResponse.json({ questions: formattedQuestions, subjects });
  } catch (error: any) {
    console.error('Admin questions list API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
