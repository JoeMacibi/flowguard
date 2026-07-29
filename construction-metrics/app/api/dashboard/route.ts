import { getDb } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = getDb();

    // Overall portfolio metrics
    const portfolioStats = db.prepare(`
      SELECT
        COUNT(*) as total_projects,
        SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) as active_projects,
        SUM(CASE WHEN status = 'NEAR_COMPLETION' THEN 1 ELSE 0 END) as near_completion,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_projects,
        SUM(budget_total) as total_budget,
        SUM(budget_spent) as total_spent,
        ROUND(AVG(CAST((SELECT AVG(progress_percentage) FROM phases WHERE project_id = projects.project_id) AS FLOAT)), 1) as portfolio_avg_progress
      FROM projects
    `).get();

    // Recent timeline events
    const recentEvents = db.prepare(`
      SELECT 
        project_id,
        (SELECT project_name FROM projects WHERE project_id = timeline_events.project_id) as project_name,
        event_type,
        event_title,
        event_date,
        severity
      FROM timeline_events
      ORDER BY event_date DESC
      LIMIT 10
    `).all();

    // Projects at risk
    const atRiskProjects = db.prepare(`
      SELECT 
        p.project_id,
        p.project_name,
        p.budget_total,
        p.budget_spent,
        ROUND(((p.budget_spent - p.budget_total) / p.budget_total * 100), 1) as budget_variance_percent,
        AVG(ph.progress_percentage) as avg_progress
      FROM projects p
      LEFT JOIN phases ph ON p.project_id = ph.project_id
      WHERE (p.budget_spent > p.budget_total * 1.05) 
         OR (AVG(ph.progress_percentage) < 50 AND p.status = 'ACTIVE')
      GROUP BY p.project_id
      ORDER BY p.budget_spent DESC
      LIMIT 5
    `).all();

    // Phase completion trends
    const phaseStats = db.prepare(`
      SELECT
        COUNT(*) as total_phases,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending
      FROM phases
    `).get();

    return NextResponse.json({
      portfolio: portfolioStats,
      phase_stats: phaseStats,
      recent_events: recentEvents,
      at_risk_projects: atRiskProjects
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
