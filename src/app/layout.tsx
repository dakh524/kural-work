import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import { AuthProvider } from '@/components/AuthProvider';
import { LayoutStateProvider } from '@/components/LayoutStateProvider';

export const metadata: Metadata = {
  title: 'KURAL WORK — Every Voice Counts. Every Rupee Matters.',
  description:
    'An AI-powered, multilingual, voice-first wage protection, dispute prevention and reconciliation platform for India\'s informal workforce.',
  keywords: [
    'Voice AI',
    'Wage Protection',
    'Informal Workforce',
    'Worker Empowerment',
    'Dispute Reconciliation',
    'Tamil',
    'Hindi',
    'English',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full overflow-hidden print:h-auto print:overflow-visible">
      <body className="h-full m-0 p-0 overflow-hidden print:h-auto print:overflow-visible bg-kural-cream text-kural-text antialiased selection:bg-emerald-200 selection:text-emerald-950">
        <AuthProvider>
          <LanguageProvider>
            <LayoutStateProvider>{children}</LayoutStateProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
