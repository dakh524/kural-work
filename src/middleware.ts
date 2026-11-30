import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/(.*)',
  '/worker(.*)',
  '/contractor(.*)',
  '/detective(.*)',
  '/reconciliation(.*)',
  '/grievance(.*)',
  '/passport(.*)',
  '/report(.*)',
  '/onboarding(.*)',
]);

export default clerkMiddleware((auth, req) => {
  // Hackathon demo mode and public routes remain freely accessible
  // When an authenticated Clerk session exists, auth() provides the user identity
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
