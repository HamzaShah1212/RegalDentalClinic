import type { Metadata } from 'next';
import './globals.css';
import MobileActions from '@/components/MobileActions';

export const metadata: Metadata = {
  metadataBase: new URL('https://regaldentalclinic.com'),
  title: {
    default: 'Regal Dental Clinic | Best Dentist in PWD, Islamabad & Rawalpindi',
    template: '%s | Regal Dental Clinic',
  },
  description:
    'Regal Dental Clinic on Main PWD Road, Block C, Police Foundation, Islamabad & Rawalpindi. Led by Dr. Bilal (BDS) — dental implants, zirconium veneers, braces, clear aligners, root canal treatment, crowns & cleanings. Mon–Sat 3 PM–9 PM (Morning & Sunday on call).',
  keywords: [
    'Regal Dental Clinic',
    'dentist in PWD',
    'dentist in PWD Islamabad',
    'dentist in PWD Rawalpindi',
    'dental clinic Police Foundation Islamabad',
    'Dr Bilal dentist',
    'dental implants Islamabad',
    'zirconium veneers Rawalpindi',
    'braces and clear aligners PWD',
    'root canal treatment PWD',
    'teeth cleaning scaling PWD',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: 'Regal Dental Clinic | Dentist in PWD, Islamabad & Rawalpindi',
    description:
      'Trusted dental care on Main PWD Road, Block C, Police Foundation. Implants, veneers, braces, clear aligners, root canals & check-ups. Mon–Sat 3 PM–9 PM.',
    type: 'website',
    locale: 'en_PK',
    siteName: 'Regal Dental Clinic',
    url: 'https://regaldentalclinic.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Regal Dental Clinic | Dentist in PWD, Islamabad & Rawalpindi',
    description:
      'Trusted dental care on Main PWD Road, Block C, Police Foundation. Book an appointment or WhatsApp 0345 9477068.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        {children}
        <MobileActions />
      </body>
    </html>
  );
}
