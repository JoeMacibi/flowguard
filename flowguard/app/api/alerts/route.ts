import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = getDb();

    const alerts = db.prepare(`
      SELECT * FROM alerts
      ORDER BY 
        CASE 
          WHEN is_resolved = 0 THEN 0
          ELSE 1
        END,
        CASE
          WHEN severity = 'HIGH' THEN 0
          WHEN severity = 'MEDIUM' THEN 1
          ELSE 2
        END,
        created_at DESC
      LIMIT 50
    `).all();

    const stats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN is_resolved = 0 THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN severity = 'HIGH' THEN 1 ELSE 0 END) as high_severity,
        SUM(CASE WHEN severity = 'MEDIUM' THEN 1 ELSE 0 END) as medium_severity,
        SUM(CASE WHEN severity = 'LOW' THEN 1 ELSE 0 END) as low_severity
      FROM alerts
    `).get();

    return NextResponse.json({
      alerts,
      stats
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}
