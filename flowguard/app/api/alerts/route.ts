import { getAlerts } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const data = getAlerts();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}
