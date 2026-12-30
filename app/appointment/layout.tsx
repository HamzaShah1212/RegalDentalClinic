import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Book a Dental Appointment in PWD, Rawalpindi',
  description: 'Request a dental appointment with Regal Dental Clinic in PWD, Rawalpindi. The clinic will contact you to confirm availability.',
  alternates: { canonical: '/appointment' },
};

export default function AppointmentLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
