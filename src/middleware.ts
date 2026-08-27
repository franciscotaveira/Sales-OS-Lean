import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    
    // Allow access to auth pages without token
    if (path.startsWith('/login') || path.startsWith('/register') || path.startsWith('/forgot-password')) {
      return NextResponse.next();
    }
    
    // Allow API routes to handle their own auth
    if (path.startsWith('/api/')) {
      return NextResponse.next();
    }
    
    // Redirect to login if no token
    if (!token) {
      const callbackUrl = encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search);
      return NextResponse.redirect(new URL(`/login?callbackUrl=${callbackUrl}`, req.url));
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow auth pages
        if (req.nextUrl.pathname.startsWith('/login') || 
            req.nextUrl.pathname.startsWith('/register') || 
            req.nextUrl.pathname.startsWith('/forgot-password')) {
          return true;
        }
        // Allow API routes
        if (req.nextUrl.pathname.startsWith('/api/')) {
          return true;
        }
        // Require token for dashboard
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/pipeline/:path*',
    '/calls/:path*',
    '/inbox/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/api/:path*',
  ],
};