'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Reading {
  id: number;
  meter_id: string;
  reading_value: number;
  flow_rate: number;
  temperature: number;
  pressure: number;
  timestamp: string;
}

interface Alert {
  id: number;
  meter_id: string;
  alert_type: string;
  severity: string;
  message: string;
  leak_probability: number;
  is_resolved: boolean;
  created_at: string;
}

interface Stats {
  total_readings: number;
  avg_flow: number;
  peak_flow: number;
  min_flow: number;
  avg_temp: number;
  avg_pressure: number;
}

export default function MeterDetail({ params }: { params: Promise<{ id: string }> }) {
  const [meterId, setMeterId] = useState<string>('');
  const [readings, setReadings] = useState<Reading[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then(({ id }) => {
      setMeterId(id);
      fetchData(id);
    });
  }, [params]);

  async function fetchData(id: string) {
    try {
      const res = await fetch(`/api/meters/${id}`);
      if (res.ok) {
        const data = await res.json();
        setReadings(data.readings);
        setAlerts(data.alerts);
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching meter data:', error);
    } finally {
      setLoading(false);
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'HIGH': return 'bg-red-100 border-red-300 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'LOW': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getLeakRiskColor = (probability: number) => {
    if (probability > 0.7) return 'text-red-600';
    if (probability > 0.4) return 'text-orange-600';
    return 'text-green-600';
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="text-blue-300 hover:text-blue-200 mb-6 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{meterId}</h1>
          <p className="text-slate-600">Detailed telemetry and alert history</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          </div>
        ) : (
          <>
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <div className="text-sm font-medium text-blue-600">Average Flow Rate</div>
                  <div className="text-3xl font-bold text-blue-900">{stats.avg_flow.toFixed(1)}</div>
                  <div className="text-xs text-blue-600">L/h</div>
                </div>
                <div className="bg-red-50 rounded-lg p-6 border border-red-200">
                  <div className="text-sm font-medium text-red-600">Peak Flow Rate</div>
                  <div className="text-3xl font-bold text-red-900">{stats.peak_flow.toFixed(1)}</div>
                  <div className="text-xs text-red-600">L/h</div>
                </div>
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <div className="text-sm font-medium text-green-600">Min Flow Rate</div>
                  <div className="text-3xl font-bold text-green-900">{stats.min_flow.toFixed(1)}</div>
                  <div className="text-xs text-green-600">L/h</div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Alerts */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Alerts & Events</h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {alerts.length > 0 ? (
                    alerts.map(alert => (
                      <div key={alert.id} className={`p-4 rounded-lg border-l-4 ${getSeverityColor(alert.severity)}`}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-semibold">{alert.alert_type}</div>
                          <span className="text-xs font-bold">{new Date(alert.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-sm mb-2">{alert.message}</p>
                        <div className="flex justify-between items-center">
                          <span className={`text-sm font-semibold ${getLeakRiskColor(alert.leak_probability)}`}>
                            Leak Risk: {(alert.leak_probability * 100).toFixed(0)}%
                          </span>
                          {alert.is_resolved && (
                            <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded">Resolved</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">No alerts</p>
                  )}
                </div>
              </div>

              {/* Recent Readings */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Readings</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {readings.length > 0 ? (
                    readings.slice(0, 20).map(reading => (
                      <div key={reading.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                          <div className="text-sm font-semibold text-slate-900">
                            {new Date(reading.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-slate-600">Flow: </span>
                            <span className="font-bold text-slate-900">{reading.flow_rate.toFixed(1)} L/h</span>
                          </div>
                          <div>
                            <span className="text-slate-600">Reading: </span>
                            <span className="font-bold text-slate-900">{reading.reading_value.toFixed(0)} m³</span>
                          </div>
                          <div>
                            <span className="text-slate-600">Temp: </span>
                            <span className="font-bold text-slate-900">{reading.temperature?.toFixed(1) || 'N/A'}°C</span>
                          </div>
                          <div>
                            <span className="text-slate-600">Pressure: </span>
                            <span className="font-bold text-slate-900">{reading.pressure?.toFixed(2) || 'N/A'} bar</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500">No readings</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
