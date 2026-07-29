import { getMeterById } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = getMeterById(id);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching meter data:', error);
    return NextResponse.json({ error: 'Failed to fetch meter data' }, { status: 500 });
  }
}
