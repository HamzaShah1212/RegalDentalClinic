import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';

const KEY_BYTES = 64;

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, KEY_BYTES, (error, key) => error ? reject(error) : resolve(key as Buffer));
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('base64url');
  const hash = await derive(password, salt);
  return `scrypt$${salt}$${hash.toString('base64url')}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, encodedHash, extra] = storedHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !encodedHash || extra) return false;
  try {
    const expected = Buffer.from(encodedHash, 'base64url');
    const actual = await derive(password, salt);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
