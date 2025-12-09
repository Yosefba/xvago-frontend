import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from './i18n/routing';

// Create the next-intl middleware
const intlMiddleware = createMiddleware(routing);

export function middleware(request: NextRequest) {
  // First, handle i18n routing
  const response = intlMiddleware(request);

  // Check for JWT token in cookies for auth protection
  const token = request.cookies.get('token')?.value || request.cookies.get('jwt')?.value || request.cookies.get('accessToken')?.value;

  const isAuthenticated = !!token;
  const { pathname } = request.nextUrl;

  // Define protected routes (without locale prefix)
  const protectedRoutes = ['/bookings', '/favorites', '/settings'];

  // Remove locale prefix to check protected routes
  const pathWithoutLocale = pathname.replace(/^\/(en|he)/, '');
  const isProtectedRoute = protectedRoutes.some(route => pathWithoutLocale.startsWith(route));

  // If trying to access protected route without auth, redirect to home
  if (isProtectedRoute && !isAuthenticated) {
    const locale = pathname.match(/^\/(en|he)/)?.[1] || routing.defaultLocale;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}`;
    url.searchParams.set('redirect', pathWithoutLocale);
    return Response.redirect(url);
  }

  return response;
}

export const config = {
  // Match all pathnames except for:
  // - api routes
  // - _next (Next.js internals)
  // - _vercel (Vercel internals)
  // - static files (images, fonts, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
