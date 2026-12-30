import { NextResponse } from 'next/server';
import { createContactMessage } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, message } = body;
    if (!name || !phone || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await createContactMessage({ name, phone, message });
    return NextResponse.json({ success: true, message: 'Message sent successfully' });
  } catch (error: any) {
    console.error('Contact message error:', error);
    return NextResponse.json({ error: error.message || 'Database error' }, { status: 500 });
  }
}




