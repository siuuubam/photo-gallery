import { NextResponse } from 'next/server';

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Only protect the home page and upload page
  if (pathname === '/' || pathname.startsWith('/upload') || pathname.startsWith('/admin')) {
    const sessionToken = req.cookies.get('nerv_session')?.value;
    
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/upload/:path*', '/admin/:path*'],
};