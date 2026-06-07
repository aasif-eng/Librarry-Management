import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // protect dashboard routes
  const protectedPaths = ['/', '/students', '/seats', '/attendance', '/payments', '/books', '/notices', '/settings'];
  const isProtected = protectedPaths.some(p => pathname === p || pathname.startsWith(`/${p.replace(/^\//, '')}`));
  const token = req.cookies.get('token')?.value || null;
  if (isProtected && !token) {
    const loginUrl = new URL('/login', req.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/students/:path*', '/seats/:path*', '/attendance/:path*', '/payments/:path*', '/books/:path*', '/notices/:path*', '/settings/:path*']
};
