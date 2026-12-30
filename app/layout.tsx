import type { Metadata } from 'next';
import './globals.css';
import MobileActions from '@/components/MobileActions';

export const metadata: Metadata = {
  metadataBase: new URL('https://regaldentalclinic.com'),
  title: { default: 'Regal Dental Clinic | Dentist in PWD, Rawalpindi', template: '%s | Regal Dental Clinic' },
  description: 'Personalised dental care in PWD, Rawalpindi. Explore check-ups, tooth-coloured fillings, root canal treatment, implants, and appointment options.',
  openGraph: {
    title: 'Regal Dental Clinic | Dentist in PWD, Rawalpindi',
    description: 'Personalised dental care in PWD, Rawalpindi. Ask about treatments or request an appointment.',
    type: 'website',
    url: 'https://regaldentalclinic.com',
  },
  twitter: { card: 'summary_large_image', title: 'Regal Dental Clinic | Dentist in PWD, Rawalpindi', description: 'Personalised dental care in PWD, Rawalpindi.' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body suppressHydrationWarning>{children}<MobileActions /></body></html>;
}
