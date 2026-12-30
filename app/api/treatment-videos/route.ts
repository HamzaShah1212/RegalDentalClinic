import { NextResponse } from 'next/server';
import { getPublishedTreatmentVideos } from '@/lib/treatment-videos';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return NextResponse.json({ videos: await getPublishedTreatmentVideos() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ videos: [] }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
