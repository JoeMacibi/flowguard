import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    // Get project details
    const project = db.prepare(`
      SELECT * FROM projects WHERE project_id = ?
    `).get(id);

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Get all phases
    const phases = db.prepare(`
      SELECT * FROM phases WHERE project_id = ?
      ORDER BY phase_number
    `).all(id);

    // Get timeline events
    const timeline = db.prepare(`
      SELECT * FROM timeline_events WHERE project_id = ?
      ORDER BY event_date DESC
      LIMIT 20
    `).all(id);

    // Calculate metrics
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_phases,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_phases,
        SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) as in_progress_phases,
        AVG(progress_percentage) as avg_progress,
        SUM(budget) as total_phase_budget,
        SUM(spent) as total_phase_spent
      FROM phases
      WHERE project_id = ?
    `).get(id);

    return NextResponse.json({
      project,
      phases,
      timeline,
      stats
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch project data' }, { status: 500 });
  }
}
