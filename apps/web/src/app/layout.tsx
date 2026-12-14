import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/layout/SkipLink';
import '../styles/tokens.css';
import '../styles/globals.css';
import '../styles/components.css';
export const metadata: Metadata = {
  title: 'RPD Docs | Document intelligence',
  description: 'Explore evidence-backed document extraction, validation and reconciliation in the RPD Docs product preview.',
  openGraph: { title: 'RPD Docs | Document intelligence', description: 'From document to structured data, with evidence.', type: 'website' },
  robots: { index: false, follow: false },
};
export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="en"><body><SkipLink/>{children}</body></html>;
}
