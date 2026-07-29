import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = getDb();
    
    const meters = db.prepare(`
      SELECT 
        meter_id,
        COUNT(*) as reading_count,
        AVG(flow_rate) as avg_flow,
        MAX(flow_rate) as max_flow,
        MIN(flow_rate) as min_flow,
        MAX(timestamp) as last_reading,
        AVG(reading_value) as total_consumption
      FROM meter_readings
      GROUP BY meter_id
      ORDER BY meter_id
    `).all();

    const metersWithAlerts = (meters as any[]).map(meter => {
      const alerts = db.prepare(`
        SELECT COUNT(*) as count, SUM(CASE WHEN is_resolved = 0 THEN 1 ELSE 0 END) as active
        FROM alerts
        WHERE meter_id = ?
      `).get(meter.meter_id) as any;

      const latestAlert = db.prepare(`
        SELECT * FROM alerts
        WHERE meter_id = ?
        ORDER BY created_at DESC
        LIMIT 1
      `).get(meter.meter_id) as any;

      return {
        ...meter,
        alerts_total: alerts.count,
        alerts_active: alerts.active,
        risk_level: calculateRiskLevel(alerts.count, alerts.active, meter.max_flow),
        latest_alert: latestAlert
      };
    });

    return NextResponse.json(metersWithAlerts);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch meters' }, { status: 500 });
  }
}

function calculateRiskLevel(total: number, active: number, maxFlow: number): string {
  if (active > 0) return 'CRITICAL';
  if (total > 2 || maxFlow > 40) return 'HIGH';
  if (total > 0) return 'MEDIUM';
  return 'LOW';
}
