import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Fast bounce if an unauthenticated visitor hits /admin without a session cookie
  // (Replace 'session' with your actual cookie name from src/lib/auth.ts if different)
  if (pathname.startsWith('/admin')) {
    const hasSessionCookie = request.cookies.getAll().length > 0;
    if (!hasSessionCookie) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};