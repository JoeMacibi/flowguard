import fs from 'fs';
import path from 'path';

interface MeterReading {
  id: number;
  meter_id: string;
  reading_value: number;
  flow_rate: number;
  temperature?: number;
  pressure?: number;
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

interface Database {
  meter_readings: MeterReading[];
  alerts: Alert[];
}

const dataDir = path.join(process.cwd(), '.data');
const dbFile = path.join(dataDir, 'flowguard.json');

function ensureDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function loadDb(): Database {
  ensureDir();
  
  if (fs.existsSync(dbFile)) {
    const data = fs.readFileSync(dbFile, 'utf-8');
    return JSON.parse(data);
  }
  
  // Initialize empty database
  const initialDb: Database = {
    meter_readings: [],
    alerts: []
  };
  
  // Seed data
  seedData(initialDb);
  saveDb(initialDb);
  return initialDb;
}

function saveDb(db: Database) {
  ensureDir();
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

function seedData(db: Database) {
  const now = new Date();
  const meterIds = ['METER-001', 'METER-002', 'METER-003'];
  
  // Generate 30 days of hourly readings
  for (let i = 0; i < 720; i++) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    
    for (const meterId of meterIds) {
      // Base flow rate with variation
      let flowRate = 15 + Math.random() * 10;
      
      // Add anomaly for METER-002 on certain hours
      if (meterId === 'METER-002' && i > 500 && i < 520) {
        flowRate = 65 + Math.random() * 15; // Spike indicating potential leak
      }
      
      const reading: MeterReading = {
        id: db.meter_readings.length + 1,
        meter_id: meterId,
        reading_value: Math.random() * 1000 + 5000,
        flow_rate: Math.round(flowRate * 10) / 10,
        temperature: 18 + Math.random() * 8,
        pressure: 3.5 + Math.random() * 0.5,
        timestamp: timestamp.toISOString()
      };
      
      db.meter_readings.push(reading);
    }
  }
  
  // Add alerts
  db.alerts = [
    {
      id: 1,
      meter_id: 'METER-002',
      alert_type: 'ABNORMAL_FLOW',
      severity: 'HIGH',
      message: 'Abnormal flow pattern detected - potential leak',
      leak_probability: 0.87,
      is_resolved: false,
      created_at: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      meter_id: 'METER-002',
      alert_type: 'PRESSURE_DROP',
      severity: 'MEDIUM',
      message: 'Pressure drop detected',
      leak_probability: 0.45,
      is_resolved: false,
      created_at: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      meter_id: 'METER-001',
      alert_type: 'TEMPERATURE_ANOMALY',
      severity: 'LOW',
      message: 'Unusual temperature reading',
      leak_probability: 0.15,
      is_resolved: true,
      created_at: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString()
    }
  ];
}

export function getMeters() {
  const db = loadDb();
  
  const meterStats = new Map<string, any>();
  
  for (const reading of db.meter_readings) {
    if (!meterStats.has(reading.meter_id)) {
      meterStats.set(reading.meter_id, {
        meter_id: reading.meter_id,
        readings: [],
        flows: []
      });
    }
    const stat = meterStats.get(reading.meter_id)!;
    stat.readings.push(reading.reading_value);
    stat.flows.push(reading.flow_rate);
  }
  
  const meters = Array.from(meterStats.values()).map(stat => {
    const readings = stat.readings;
    const flows = stat.flows;
    
    const alerts = db.alerts.filter(a => a.meter_id === stat.meter_id);
    const activeAlerts = alerts.filter(a => !a.is_resolved);
    
    const latestReading = db.meter_readings
      .filter(r => r.meter_id === stat.meter_id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    
    return {
      meter_id: stat.meter_id,
      reading_count: readings.length,
      avg_flow: Math.round((flows.reduce((a: number, b: number) => a + b, 0) / flows.length) * 10) / 10,
      max_flow: Math.max(...flows),
      min_flow: Math.min(...flows),
      last_reading: latestReading?.timestamp,
      total_consumption: Math.round(readings.reduce((a: number, b: number) => a + b, 0) / 1000) / 10,
      alerts_total: alerts.length,
      alerts_active: activeAlerts.length,
      risk_level: activeAlerts.length > 0 ? 'CRITICAL' : (alerts.length > 2 || Math.max(...flows) > 40) ? 'HIGH' : alerts.length > 0 ? 'MEDIUM' : 'LOW',
      latest_alert: activeAlerts[0]
    };
  });
  
  return meters;
}

export function getMeterById(meterId: string) {
  const db = loadDb();
  
  const readings = db.meter_readings
    .filter(r => r.meter_id === meterId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  const alerts = db.alerts.filter(a => a.meter_id === meterId);
  
  return {
    meter_id: meterId,
    readings: readings.slice(0, 168), // Last 7 days hourly
    alerts: alerts.slice(0, 20),
    stats: {
      total_readings: readings.length,
      avg_flow: Math.round((readings.reduce((a: number, b: MeterReading) => a + b.flow_rate, 0) / readings.length) * 10) / 10,
      max_flow: Math.max(...readings.map(r => r.flow_rate)),
      min_flow: Math.min(...readings.map(r => r.flow_rate))
    }
  };
}

export function getAlerts() {
  const db = loadDb();
  
  return {
    alerts: db.alerts,
    stats: {
      total: db.alerts.length,
      active: db.alerts.filter(a => !a.is_resolved).length,
      high_severity: db.alerts.filter(a => a.severity === 'HIGH').length,
      medium_severity: db.alerts.filter(a => a.severity === 'MEDIUM').length,
      low_severity: db.alerts.filter(a => a.severity === 'LOW').length
    }
  };
}
