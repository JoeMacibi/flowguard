import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = getDb();

    const projects = db.prepare(`
      SELECT 
        project_id,
        project_name,
        client_name,
        start_date,
        planned_end_date,
        actual_end_date,
        budget_total,
        budget_spent,
        status,
        description
      FROM projects
      ORDER BY created_at DESC
    `).all();

    const enriched = (projects as any[]).map(proj => {
      const phases = db.prepare('SELECT COUNT(*) as total, SUM(CASE WHEN status = "COMPLETED" THEN 1 ELSE 0 END) as completed FROM phases WHERE project_id = ?').get(proj.project_id) as any;
      
      const avgProgress = db.prepare('SELECT AVG(progress_percentage) as avg_progress FROM phases WHERE project_id = ?').get(proj.project_id) as any;
      
      const budgetVariance = proj.budget_spent - proj.budget_total;
      const variancePercent = ((budgetVariance / proj.budget_total) * 100).toFixed(1);

      return {
        ...proj,
        phases_total: phases.total,
        phases_completed: phases.completed,
        overall_progress: Math.round(avgProgress.avg_progress || 0),
        budget_variance_percent: variancePercent,
        days_elapsed: Math.floor((new Date().getTime() - new Date(proj.start_date).getTime()) / (1000 * 60 * 60 * 24)),
        completion_status: getCompletionStatus(proj.status, avgProgress.avg_progress || 0)
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

function getCompletionStatus(status: string, progress: number): string {
  if (status === 'COMPLETED') return 'Complete';
  if (status === 'NEAR_COMPLETION' && progress > 85) return 'Near Completion';
  if (status === 'ACTIVE') return 'In Progress';
  return status;
}
