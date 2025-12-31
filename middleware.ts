import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

// Middleware handles i18n routing only
// Auth protection is handled client-side via useRequireAuth hook
export default createMiddleware(routing)

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
