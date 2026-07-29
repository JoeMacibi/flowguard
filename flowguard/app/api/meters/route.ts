import { getMeters } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const meters = getMeters();
    return NextResponse.json(meters);
  } catch (error) {
    console.error('Error fetching meters:', error);
    return NextResponse.json({ error: 'Failed to fetch meters' }, { status: 500 });
  }
}
