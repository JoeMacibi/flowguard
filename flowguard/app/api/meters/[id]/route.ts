import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const readings = db.prepare(`
      SELECT * FROM meter_readings
      WHERE meter_id = ?
      ORDER BY timestamp DESC
      LIMIT 168
    `).all(id);

    const alerts = db.prepare(`
      SELECT * FROM alerts
      WHERE meter_id = ?
      ORDER BY created_at DESC
      LIMIT 20
    `).all(id);

    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_readings,
        AVG(flow_rate) as avg_flow,
        MAX(flow_rate) as peak_flow,
        MIN(flow_rate) as min_flow,
        AVG(temperature) as avg_temp,
        AVG(pressure) as avg_pressure
      FROM meter_readings
      WHERE meter_id = ?
    `).get(id);

    return NextResponse.json({
      meter_id: id,
      readings,
      alerts,
      stats
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch meter data' }, { status: 500 });
  }
}
