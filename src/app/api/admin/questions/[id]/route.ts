import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { cookies } from 'next/headers';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: Request, { params }: RouteContext) {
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

    const { id } = await params;
    const { text, options, correctAnswer, explanation } = await req.json();

    if (!text || !options || !correctAnswer) {
      return NextResponse.json({ error: 'Text, options, and correctAnswer are required' }, { status: 400 });
    }

    const updated = await db.question.update({
      where: { id },
      data: {
        text: text.trim(),
        options: JSON.stringify(options),
        correctAnswer,
        explanation: explanation ? explanation.trim() : null,
      },
    });

    const formattedUpdated = {
      ...updated,
      options: typeof updated.options === 'string' ? JSON.parse(updated.options) : updated.options
    };

    return NextResponse.json({
      message: 'Question updated successfully',
      question: formattedUpdated,
    });
  } catch (error: any) {
    console.error('Question PUT API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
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

    const { id } = await params;

    await db.question.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Question deleted successfully',
    });
  } catch (error: any) {
    console.error('Question DELETE API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
