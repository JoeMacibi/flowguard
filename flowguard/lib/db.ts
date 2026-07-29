import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'flowguard.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeSchema();
  }
  return db;
}

function initializeSchema() {
  const db = getDb();
  
  // Meter readings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS meter_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meter_id TEXT NOT NULL,
      reading_value REAL NOT NULL,
      flow_rate REAL NOT NULL,
      temperature REAL,
      pressure REAL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Alerts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meter_id TEXT NOT NULL,
      alert_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      leak_probability REAL DEFAULT 0,
      is_resolved BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME
    );
  `);

  // Seed data if empty
  const meterCount = db.prepare('SELECT COUNT(*) as count FROM meter_readings').get() as any;
  if (meterCount.count === 0) {
    seedData();
  }
}

function seedData() {
  const db = getDb();
  const now = new Date();
  
  // Insert sample readings for 3 meters over past 30 days
  const meters = ['METER-001', 'METER-002', 'METER-003'];
  const readingsStmt = db.prepare(`
    INSERT INTO meter_readings (meter_id, reading_value, flow_rate, temperature, pressure, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  for (let daysAgo = 30; daysAgo >= 0; daysAgo--) {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    
    // 4 readings per day per meter
    for (let i = 0; i < 4; i++) {
      date.setHours(date.getHours() + 6);
      
      for (const meter of meters) {
        const baseFlow = meter === 'METER-002' ? 35 : 25; // METER-002 is high
        const anomaly = daysAgo === 5 && meter === 'METER-002' ? 15 : 0; // Spike 5 days ago
        const flow = baseFlow + Math.random() * 10 + anomaly;
        
        readingsStmt.run(
          meter,
          Math.random() * 1000 + 100,
          flow,
          15 + Math.random() * 5,
          2.5 + Math.random() * 0.5,
          date.toISOString()
        );
      }
    }
  }

  // Insert alerts
  const alertsStmt = db.prepare(`
    INSERT INTO alerts (meter_id, alert_type, severity, message, leak_probability, is_resolved, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  alertsStmt.run(
    'METER-002',
    'ANOMALY_DETECTED',
    'HIGH',
    'Unusual flow spike detected at 2:15 PM',
    0.87,
    0,
    new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  );

  alertsStmt.run(
    'METER-001',
    'HIGH_FLOW',
    'MEDIUM',
    'Flow rate 22% above normal average',
    0.34,
    1,
    new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  );

  alertsStmt.run(
    'METER-003',
    'PRESSURE_LOW',
    'LOW',
    'Pressure dropped below threshold',
    0.12,
    1,
    new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  );
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
