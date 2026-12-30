import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Regal Dental Clinic — Thoughtful care, brighter smiles',
  description: 'A more personal dental experience in PWD, Rawalpindi. Explore smile makeovers, fillings, preventive care, and a thoughtful approach to your smile.',
  openGraph: {
    title: 'Regal Dental Clinic — A smile that feels like you',
    description: 'Thoughtful dental care, personal conversations, and a little more confidence in every smile.',
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body suppressHydrationWarning>{children}</body></html>;
}
