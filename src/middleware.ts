import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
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

const clerkHandler = clerkMiddleware((_auth, req) => {
  // Hackathon demo mode and public routes remain freely accessible
  // When an authenticated Clerk session exists, auth() provides the user identity
  if (!isPublicRoute(req)) {
    return NextResponse.next();
  }
});

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const pubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';
  const secretKey = process.env.CLERK_SECRET_KEY || '';

  if (pubKey.startsWith('pk_') && secretKey.startsWith('sk_')) {
    return clerkHandler(req, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
