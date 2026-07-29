'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Meter {
  meter_id: string;
  reading_count: number;
  avg_flow: number;
  max_flow: number;
  min_flow: number;
  last_reading: string;
  total_consumption: number;
  alerts_total: number;
  alerts_active: number;
  risk_level: string;
  latest_alert?: any;
}

interface AlertStats {
  total: number;
  active: number;
  high_severity: number;
  medium_severity: number;
  low_severity: number;
}

export default function Dashboard() {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [alertStats, setAlertStats] = useState<AlertStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [metersRes, alertsRes] = await Promise.all([
          fetch('/api/meters'),
          fetch('/api/alerts')
        ]);

        if (metersRes.ok) setMeters(await metersRes.json());
        if (alertsRes.ok) {
          const data = await alertsRes.json();
          setAlertStats(data.stats);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return 'bg-red-50 border-red-200';
      case 'HIGH': return 'bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-green-50 border-green-200';
    }
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">FlowGuard</h1>
          <p className="text-slate-400">Utility Meter Telemetry & Leak Detection System</p>
        </div>

        {alertStats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <div className="text-sm font-medium text-slate-600">Total Alerts</div>
              <div className="text-3xl font-bold text-slate-900">{alertStats.total}</div>
            </div>
            <div className="bg-red-50 rounded-lg p-6 shadow-lg border border-red-200">
              <div className="text-sm font-medium text-red-600">Active</div>
              <div className="text-3xl font-bold text-red-900">{alertStats.active}</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-6 shadow-lg border border-orange-200">
              <div className="text-sm font-medium text-orange-600">High Severity</div>
              <div className="text-3xl font-bold text-orange-900">{alertStats.high_severity}</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-6 shadow-lg border border-yellow-200">
              <div className="text-sm font-medium text-yellow-600">Medium</div>
              <div className="text-3xl font-bold text-yellow-900">{alertStats.medium_severity}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-6 shadow-lg border border-green-200">
              <div className="text-sm font-medium text-green-600">Low</div>
              <div className="text-3xl font-bold text-green-900">{alertStats.low_severity}</div>
            </div>
          </div>
        )}

        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Connected Meters</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {meters.map(meter => (
                <Link key={meter.meter_id} href={`/meters/${meter.meter_id}`}>
                  <div className={`rounded-lg p-6 shadow-lg border-2 cursor-pointer transition-transform hover:scale-105 ${getRiskColor(meter.risk_level)}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">{meter.meter_id}</h3>
                        <p className="text-xs text-slate-600">
                          Last: {new Date(meter.last_reading).toLocaleString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadgeColor(meter.risk_level)}`}>
                        {meter.risk_level}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded p-3 bg-opacity-60">
                          <div className="text-xs text-slate-600">Avg Flow</div>
                          <div className="text-lg font-bold text-slate-900">{meter.avg_flow.toFixed(1)} L/h</div>
                        </div>
                        <div className="bg-white rounded p-3 bg-opacity-60">
                          <div className="text-xs text-slate-600">Peak Flow</div>
                          <div className="text-lg font-bold text-slate-900">{meter.max_flow.toFixed(1)} L/h</div>
                        </div>
                      </div>

                      <div className="bg-white rounded p-3 bg-opacity-60">
                        <div className="text-xs text-slate-600">Total Consumption</div>
                        <div className="text-lg font-bold text-slate-900">{meter.total_consumption.toFixed(0)} m³</div>
                      </div>

                      {meter.alerts_active > 0 && (
                        <div className="bg-red-100 rounded p-3 border border-red-300">
                          <div className="text-xs text-red-700 font-semibold">{meter.alerts_active} Active Alert{meter.alerts_active !== 1 ? 's' : ''}</div>
                          {meter.latest_alert && (
                            <p className="text-xs text-red-600 mt-1">{meter.latest_alert.message}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="text-center text-slate-400 text-sm">
          <p>Real-time meter telemetry and predictive leak detection</p>
        </div>
      </div>
    </main>
  );
}
