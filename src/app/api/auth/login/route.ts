import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import db from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Auto-seed: if no users exist in the database, seed default Admin and Student accounts
    const userCount = await db.user.count();
    if (userCount === 0) {
      const adminHash = await bcrypt.hash('admin123', 10);
      const studentHash = await bcrypt.hash('student123', 10);
      
      await db.user.createMany({
        data: [
          {
            email: 'admin@quiz.com',
            password: adminHash,
            name: 'System Admin',
            role: 'ADMIN',
          },
          {
            email: 'student@quiz.com',
            password: studentHash,
            name: 'John Student',
            role: 'STUDENT',
          },
        ]
      });
      console.log('Seeding: Default accounts created successfully.');
    }

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'ADMIN' | 'STUDENT',
      name: user.name,
    });

    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
