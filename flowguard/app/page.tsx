'use client';

export default function Dashboard() {
  const meters = [
    { id: 'METER-001', flow: 22.5, peak: 28.3, status: 'Normal' },
    { id: 'METER-002', flow: 18.9, peak: 35.7, status: 'Warning' },
    { id: 'METER-003', flow: 15.2, peak: 19.8, status: 'Normal' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">FlowGuard</h1>
        <p className="text-slate-300 mb-12">Utility Meter Telemetry & Leak Detection</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {meters.map((meter) => (
            <div key={meter.id} className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">{meter.id}</h2>
              <div className="space-y-3 text-slate-300 text-sm mb-4">
                <div><span className="text-slate-400">Average Flow:</span> <span className="font-semibold">{meter.flow} L/h</span></div>
                <div><span className="text-slate-400">Peak Flow:</span> <span className="font-semibold">{meter.peak} L/h</span></div>
                <div><span className="text-slate-400">Status:</span> <span className="font-semibold">{meter.status}</span></div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm font-medium transition">
                  Details
                </button>
                <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded text-sm font-medium transition">
                  History
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h2 className="text-2xl font-bold text-white mb-4">System Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-slate-400 text-sm">Total Meters</div>
              <div className="text-3xl font-bold text-white">3</div>
            </div>
            <div>
              <div className="text-slate-400 text-sm">Normal</div>
              <div className="text-3xl font-bold text-green-400">2</div>
            </div>
            <div>
              <div className="text-slate-400 text-sm">Warnings</div>
              <div className="text-3xl font-bold text-yellow-400">1</div>
            </div>
            <div>
              <div className="text-slate-400 text-sm">Critical</div>
              <div className="text-3xl font-bold text-red-400">0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
