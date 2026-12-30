import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { isAdminRequest, isSameOriginRequest } from '@/lib/admin-auth';

export const runtime = 'nodejs';
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function detectImage(buffer: Buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { mime: 'image/png', extension: 'png' };
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { mime: 'image/jpeg', extension: 'jpg' };
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return { mime: 'image/webp', extension: 'webp' };
  return null;
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  if (!await isAdminRequest()) return NextResponse.json({ error: 'Sign in to upload a service image.' }, { status: 401 });
  if (Number(request.headers.get('content-length') || 0) > MAX_IMAGE_BYTES + 1024 * 1024) return NextResponse.json({ error: 'The image must be 8 MB or smaller.' }, { status: 413 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'The upload could not be read.' }, { status: 400 }); }
  const file = form.get('image');
  if (!(file instanceof File) || !file.size) return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
  if (file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: 'The image must be 8 MB or smaller.' }, { status: 413 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const image = detectImage(buffer);
  if (!image) return NextResponse.json({ error: 'Use a JPEG, PNG, or WebP image.' }, { status: 415 });

  try {
    const filename = `${randomUUID()}.${image.extension}`;
    const directory = path.join(process.cwd(), 'public', 'uploads', 'services');
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), buffer, { flag: 'wx' });
    return NextResponse.json({ imageUrl: `/uploads/services/${filename}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not save the image on the server.' }, { status: 503 });
  }
}
