export const CLERK_APP_ID = process.env.NEXT_PUBLIC_CLERK_APP_ID || 'app_3MoY1CEuCkJFWBRcJMgfDLzCvIE';

export function isClerkConfigured(): boolean {
  const pubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  return Boolean(pubKey && pubKey.startsWith('pk_') && !pubKey.includes('placeholder'));
}
