'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Project {
  project_id: string;
  project_name: string;
  client_name: string;
  status: string;
  overall_progress: number;
  budget_total: number;
  budget_spent: number;
  budget_variance_percent: number;
  phases_total: number;
  phases_completed: number;
  days_elapsed: number;
  completion_status: string;
}

interface DashboardData {
  portfolio: any;
  phase_stats: any;
  recent_events: any[];
  at_risk_projects: any[];
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [projectsRes, dashRes] = await Promise.all([
          fetch('/api/projects'),
          fetch('/api/dashboard')
        ]);

        if (projectsRes.ok) setProjects(await projectsRes.json());
        if (dashRes.ok) setDashboard(await dashRes.json());
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-50 border-green-200';
      case 'NEAR_COMPLETION': return 'bg-blue-50 border-blue-200';
      case 'ACTIVE': return 'bg-purple-50 border-purple-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-600';
    if (progress >= 75) return 'bg-blue-600';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getBudgetVarianceColor = (variance: number) => {
    if (variance < 0) return 'text-green-600';
    if (variance > 10) return 'text-red-600';
    return 'text-yellow-600';
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">ConstructionMetrics</h1>
          <p className="text-slate-600">Multi-project delivery tracking & analytics dashboard</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
          </div>
        ) : (
          <>
            {/* Portfolio Overview */}
            {dashboard && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <div className="text-sm font-medium text-slate-600">Active Projects</div>
                  <div className="text-3xl font-bold text-slate-900">{dashboard.portfolio.active_projects}</div>
                  <div className="text-xs text-slate-500 mt-1">of {dashboard.portfolio.total_projects} total</div>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <div className="text-sm font-medium text-slate-600">Portfolio Progress</div>
                  <div className="text-3xl font-bold text-slate-900">{Math.round(dashboard.portfolio.portfolio_avg_progress || 0)}%</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: `${dashboard.portfolio.portfolio_avg_progress || 0}%`}}></div>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <div className="text-sm font-medium text-slate-600">Total Budget</div>
                  <div className="text-2xl font-bold text-slate-900">${(dashboard.portfolio.total_budget / 1000000).toFixed(1)}M</div>
                  <div className="text-xs text-slate-500 mt-1">Spent: ${(dashboard.portfolio.total_spent / 1000000).toFixed(1)}M</div>
                </div>
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <div className="text-sm font-medium text-slate-600">Phase Completion</div>
                  <div className="text-2xl font-bold text-slate-900">{dashboard.phase_stats.completed}/{dashboard.phase_stats.total_phases}</div>
                  <div className="text-xs text-slate-500 mt-1">{dashboard.phase_stats.in_progress} in progress</div>
                </div>
              </div>
            )}

            {/* Projects Grid */}
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Projects</h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {projects.map(project => (
                  <Link key={project.project_id} href={`/projects/${project.project_id}`}>
                    <div className={`rounded-lg p-6 shadow-md border-2 cursor-pointer transition-transform hover:scale-105 ${getStatusColor(project.status)}`}>
                      <div className="mb-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-lg font-bold text-slate-900">{project.project_name}</h3>
                          <span className="text-xs font-semibold px-2 py-1 bg-white rounded">{project.completion_status}</span>
                        </div>
                        <p className="text-xs text-slate-600">{project.client_name}</p>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-slate-600">Progress</span>
                            <span className="text-xs font-bold text-slate-900">{project.overall_progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className={`h-2 rounded-full ${getProgressColor(project.overall_progress)}`} style={{width: `${project.overall_progress}%`}}></div>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{project.phases_completed} of {project.phases_total} phases complete</p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200">
                          <div>
                            <div className="text-xs text-slate-600">Budget</div>
                            <div className="text-sm font-bold text-slate-900">${(project.budget_total / 1000000).toFixed(1)}M</div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600">Variance</div>
                            <div className={`text-sm font-bold ${getBudgetVarianceColor(parseFloat(String(project.budget_variance_percent)))}`}>
                              {project.budget_variance_percent}%
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-slate-600 border-t border-gray-200 pt-2">
                          {project.days_elapsed} days elapsed
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* At-Risk Projects */}
            {dashboard && dashboard.at_risk_projects.length > 0 && (
              <div className="bg-red-50 rounded-lg p-6 border border-red-200 mb-12">
                <h2 className="text-xl font-bold text-red-900 mb-4">Projects At Risk</h2>
                <div className="space-y-3">
                  {dashboard.at_risk_projects.map((proj: any, idx: number) => (
                    <div key={idx} className="bg-white p-4 rounded-lg border border-red-100">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-900">{proj.project_name}</p>
                          <p className="text-xs text-slate-600">{proj.project_id}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-600">Budget Variance</p>
                          <p className="text-sm font-bold text-red-600">{proj.budget_variance_percent}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Events */}
            {dashboard && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {dashboard.recent_events.map((event: any, idx: number) => (
                    <div key={idx} className="p-3 border-l-4 border-blue-500 bg-blue-50">
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-semibold text-slate-900 text-sm">{event.event_title}</p>
                        <span className="text-xs text-slate-600">{new Date(event.event_date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-slate-600">{event.project_name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
