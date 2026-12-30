import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';

export const ADMIN_COOKIE = 'regal_admin_session';
const SESSION_LENGTH_SECONDS = 8 * 60 * 60;

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || '';
}

function signature(payload: string) {
  return createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

function matchesSecret(provided: string, expected: string) {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminConfigured() {
  return sessionSecret().length >= 32;
}

export function createAdminToken(userId: number, username: string) {
  const payload = Buffer.from(JSON.stringify({ userId, username, role: 'admin', expires: Date.now() + SESSION_LENGTH_SECONDS * 1000 })).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

export function readAdminToken(token: string | undefined) {
  if (!token || sessionSecret().length < 32) return null;
  const [payload, providedSignature] = token.split('.');
  if (!payload || !providedSignature || !matchesSecret(providedSignature, signature(payload))) return null;
  try {
    const value = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { userId?: number; username?: string; role?: string; expires?: number };
    if (!Number.isSafeInteger(value.userId) || !value.username || value.role !== 'admin' || Number(value.expires) <= Date.now()) return null;
    return { userId: value.userId as number, username: value.username };
  } catch {
    return null;
  }
}

export async function isAdminRequest() {
  const jar = await cookies();
  const session = readAdminToken(jar.get(ADMIN_COOKIE)?.value);
  if (!session) return false;
  try {
    const [rows] = await getPool().execute<Array<{ id: number } & import('mysql2/promise').RowDataPacket>>(
      "SELECT id FROM users WHERE id = ? AND username = ? AND role = 'admin' AND is_active = 1 LIMIT 1",
      [session.userId, session.username],
    );
    return rows.length === 1;
  } catch {
    return false;
  }
}

export const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: SESSION_LENGTH_SECONDS,
};

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
