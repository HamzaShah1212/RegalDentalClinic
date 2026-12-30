import { NextResponse } from 'next/server';
import { createAppointment } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, phone, email, treatment, date, time, notes } = body;
    if (!fullName || !phone || !treatment || !date || !time) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await createAppointment({ fullName, phone, email, treatment, date, time, notes });
    return NextResponse.json({ success: true, message: 'Appointment booked successfully' });
  } catch (error: any) {
    console.error('Appointment booking error:', error);
    return NextResponse.json({ error: error.message || 'Database error' }, { status: 500 });
  }
}
