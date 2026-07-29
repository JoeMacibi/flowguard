'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Phase {
  id: number;
  phase_name: string;
  phase_number: number;
  planned_start: string;
  planned_end: string;
  actual_start?: string;
  actual_end?: string;
  progress_percentage: number;
  status: string;
  budget: number;
  spent: number;
}

interface TimelineEvent {
  id: number;
  event_type: string;
  event_title: string;
  event_date: string;
  severity: string;
}

interface ProjectData {
  project: any;
  phases: Phase[];
  timeline: TimelineEvent[];
  stats: any;
}

export default function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const [projectId, setProjectId] = useState<string>('');
  const [data, setData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ id }) => {
      setProjectId(id);
      fetchData(id);
    });
  }, [params]);

  async function fetchData(id: string) {
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (res.ok) {
        setData(await res.json());
      }
    } catch (error) {
      console.error('Error fetching project data:', error);
    } finally {
      setLoading(false);
    }
  }

  const getPhaseStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 border-green-300 text-green-800';
      case 'IN_PROGRESS': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'PENDING': return 'bg-gray-100 border-gray-300 text-gray-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'DELAY': return '⚠️';
      case 'MILESTONE': return '✓';
      case 'BUDGET_ALERT': return '💰';
      case 'START': return '▶️';
      default: return '•';
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <p className="text-slate-600">Project not found</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="text-blue-600 hover:text-blue-800 mb-6 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">{data.project.project_name}</h1>
            <p className="text-slate-600">{data.project.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-slate-600">Client</div>
              <div className="text-lg font-bold text-slate-900">{data.project.client_name}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-slate-600">Status</div>
              <div className="text-lg font-bold text-slate-900">{data.project.status}</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-slate-600">Total Budget</div>
              <div className="text-lg font-bold text-slate-900">${(data.project.budget_total / 1000000).toFixed(1)}M</div>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-slate-600">Budget Spent</div>
              <div className="text-lg font-bold text-slate-900">${(data.project.budget_spent / 1000000).toFixed(1)}M</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Portfolio Stats */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Phase Progress</h2>
            <div className="space-y-4">
              {data.phases.map(phase => (
                <div key={phase.id} className={`p-4 rounded-lg border-2 ${getPhaseStatusColor(phase.status)}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">Phase {phase.phase_number}: {phase.phase_name}</p>
                      <p className="text-xs mt-1">
                        {phase.planned_start} → {phase.planned_end}
                      </p>
                    </div>
                    <span className="text-xs font-bold bg-white px-2 py-1 rounded">{phase.status}</span>
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between mb-1">
                      <span className="text-xs font-medium">Progress</span>
                      <span className="text-xs font-bold">{phase.progress_percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${phase.progress_percentage === 100 ? 'bg-green-600' : 'bg-blue-600'}`}
                        style={{width: `${phase.progress_percentage}%`}}
                      ></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-200">
                    <div>
                      <span className="text-gray-600">Budget: </span>
                      <span className="font-bold">${(phase.budget / 1000000).toFixed(1)}M</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Spent: </span>
                      <span className="font-bold">${(phase.spent / 1000000).toFixed(1)}M</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Summary */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Project Summary</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-600">Overall Progress</p>
                <p className="text-2xl font-bold text-slate-900">
                  {data.stats.total_phases > 0 
                    ? Math.round((data.stats.completed_phases / data.stats.total_phases) * 100)
                    : 0}%
                </p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-xs text-slate-600">Phases: {data.stats.completed_phases}/{data.stats.total_phases}</p>
                <p className="text-xs text-slate-600 mt-1">In Progress: {data.stats.in_progress_phases}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-xs text-slate-600">Phase Budget</p>
                <p className="text-sm font-bold text-slate-900">${(data.stats.total_phase_budget / 1000000).toFixed(1)}M</p>
                <p className="text-xs text-slate-600 mt-1">Spent: ${(data.stats.total_phase_spent / 1000000).toFixed(1)}M</p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        {data.timeline.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {data.timeline.map(event => (
                <div key={event.id} className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded">
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">{getEventIcon(event.event_type)}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">{event.event_title}</p>
                      <p className="text-xs text-slate-600">{new Date(event.event_date).toLocaleString()}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-semibold ${
                      event.severity === 'HIGH' ? 'bg-red-100 text-red-800' :
                      event.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {event.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
