import { NextResponse } from 'next/server';
import { createAppointment } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, phone, email, treatment, date, time, notes } = body;
    if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.length > 120) return NextResponse.json({ error: 'Enter your full name.' }, { status: 400 });
    if (typeof phone !== 'string' || !/^(?:\+?92|0)?3[0-9\s-]{8,13}$/.test(phone.trim())) return NextResponse.json({ error: 'Enter a valid Pakistani mobile number.' }, { status: 400 });
    if (typeof treatment !== 'string' || !treatment.trim() || treatment.length > 120) return NextResponse.json({ error: 'Select a treatment.' }, { status: 400 });
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })) return NextResponse.json({ error: 'Choose today or a future date.' }, { status: 400 });
    if (typeof time !== 'string' || !['Morning (10 AM - 1 PM)', 'Afternoon (2 PM - 5 PM)', 'Evening (5 PM - 9 PM)'].includes(time)) return NextResponse.json({ error: 'Choose an available time slot.' }, { status: 400 });
    if (typeof notes !== 'string' || notes.length > 2000) return NextResponse.json({ error: 'Notes must be 2,000 characters or fewer.' }, { status: 400 });

    await createAppointment({ fullName, phone, email, treatment, date, time, notes });
    return NextResponse.json({ success: true, message: 'Appointment booked successfully' });
  } catch (error: any) {
    console.error('Appointment booking error:', error);
    return NextResponse.json({ error: error.message || 'Database error' }, { status: 500 });
  }
}
