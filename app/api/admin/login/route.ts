import { NextResponse } from 'next/server';
import { adminCookieOptions, createAdminToken, isAdminConfigured, isSameOriginRequest } from '@/lib/admin-auth';
import { getPool } from '@/lib/db';
import { verifyPassword } from '@/lib/passwords';
import type { RowDataPacket } from 'mysql2/promise';

export const runtime = 'nodejs';

const attempts = new Map<string, { count: number; expiresAt: number }>();

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!isAdminConfigured()) return NextResponse.json({ error: 'Admin sessions are not configured. Set a 32+ character ADMIN_SESSION_SECRET in .env.local.' }, { status: 503 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const current = attempts.get(ip);
  if (current && current.expiresAt > now && current.count >= 8) {
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }
  if (current && current.expiresAt <= now) attempts.delete(ip);

  let body: { username?: string; password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Enter your admin username and password.' }, { status: 400 }); }
  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';
  let user: (RowDataPacket & { id: number; username: string; password_hash: string; role: string; is_active: number }) | undefined;
  try {
    const [rows] = await getPool().execute<Array<RowDataPacket & { id: number; username: string; password_hash: string; role: string; is_active: number }>>(
      'SELECT id, username, password_hash, role, is_active FROM users WHERE username = ? LIMIT 1',
      [username],
    );
    user = rows[0];
  } catch {
    return NextResponse.json({ error: 'Could not read the users table. Import db/schema.sql first.' }, { status: 503 });
  }
  if (!user || user.role !== 'admin' || user.is_active !== 1 || !await verifyPassword(password, user.password_hash)) {
    const previous = attempts.get(ip);
    attempts.set(ip, { count: (previous?.expiresAt && previous.expiresAt > now ? previous.count : 0) + 1, expiresAt: now + 15 * 60 * 1000 });
    return NextResponse.json({ error: 'Username or password is incorrect.' }, { status: 401 });
  }

  try {
    await getPool().execute('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
  } catch {
    return NextResponse.json({ error: 'Could not update the admin login record.' }, { status: 503 });
  }
  attempts.delete(ip);
  const response = NextResponse.json({ ok: true });
  response.cookies.set('regal_admin_session', createAdminToken(user.id, username), adminCookieOptions);
  return response;
}
