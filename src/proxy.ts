import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('session_token')?.value;

  const isAdminPath = pathname.startsWith('/admin');
  const isStudentPath = pathname.startsWith('/student');
  const isAuthPath = pathname.startsWith('/login');
  const isRoot = pathname === '/';

  // 1. If trying to access protected paths
  if (isAdminPath || isStudentPath) {
    if (!token) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyToken(token);
    if (!payload) {
      // Invalid token, clear and redirect to login
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session_token');
      return response;
    }

    // Role protection
    if (isAdminPath && payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/student/dashboard', request.url));
    }
    if (isStudentPath && payload.role !== 'STUDENT') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  // 2. If logged in and visiting auth paths or root, redirect to dashboards
  if (token && (isAuthPath || isRoot)) {
    const payload = await verifyToken(token);
    if (payload) {
      if (payload.role === 'ADMIN') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      } else if (payload.role === 'STUDENT') {
        return NextResponse.redirect(new URL('/student/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/student/:path*',
    '/login',
    '/',
  ],
};
