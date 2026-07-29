import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'construction.db');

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

  // Projects table
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id TEXT UNIQUE NOT NULL,
      project_name TEXT NOT NULL,
      client_name TEXT NOT NULL,
      start_date DATE NOT NULL,
      planned_end_date DATE NOT NULL,
      actual_end_date DATE,
      budget_total REAL NOT NULL,
      budget_spent REAL DEFAULT 0,
      status TEXT DEFAULT 'ACTIVE',
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Project phases table
  db.exec(`
    CREATE TABLE IF NOT EXISTS phases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id TEXT NOT NULL,
      phase_name TEXT NOT NULL,
      phase_number INTEGER NOT NULL,
      planned_start DATE NOT NULL,
      planned_end DATE NOT NULL,
      actual_start DATE,
      actual_end DATE,
      progress_percentage INTEGER DEFAULT 0,
      status TEXT DEFAULT 'PENDING',
      budget REAL DEFAULT 0,
      spent REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(project_id)
    );
  `);

  // Timeline events table
  db.exec(`
    CREATE TABLE IF NOT EXISTS timeline_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      event_title TEXT NOT NULL,
      event_date DATETIME NOT NULL,
      description TEXT,
      impact_days INTEGER DEFAULT 0,
      severity TEXT DEFAULT 'LOW',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(project_id)
    );
  `);

  // Seed data if empty
  const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get() as any;
  if (projectCount.count === 0) {
    seedData();
  }
}

function seedData() {
  const db = getDb();
  const now = new Date();
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  const threeMonthsFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const projectsStmt = db.prepare(`
    INSERT INTO projects (project_id, project_name, client_name, start_date, planned_end_date, budget_total, budget_spent, status, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Create 3 sample projects with different statuses
  const projects = [
    {
      project_id: 'PROJ-2024-001',
      project_name: 'Downtown Office Tower',
      client_name: 'Metropolis Development Corp',
      start_date: new Date(sixMonthsAgo.getTime() - 60 * 24 * 60 * 60 * 1000),
      planned_end: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      budget_total: 5400000,
      budget_spent: 3200000,
      status: 'ACTIVE',
      description: '42-story commercial office building with retail space'
    },
    {
      project_id: 'PROJ-2024-002',
      project_name: 'Riverside Residential Complex',
      client_name: 'Riverside Homes Ltd',
      start_date: sixMonthsAgo,
      planned_end: now,
      budget_total: 8600000,
      budget_spent: 8200000,
      status: 'NEAR_COMPLETION',
      description: '250-unit residential complex with amenities'
    },
    {
      project_id: 'PROJ-2024-003',
      project_name: 'Tech Campus Infrastructure',
      client_name: 'InnovateTech Solutions',
      start_date: now,
      planned_end: threeMonthsFromNow,
      budget_total: 2800000,
      budget_spent: 150000,
      status: 'ACTIVE',
      description: 'Data center and infrastructure buildout'
    }
  ];

  projects.forEach(proj => {
    projectsStmt.run(
      proj.project_id,
      proj.project_name,
      proj.client_name,
      proj.start_date.toISOString().split('T')[0],
      proj.planned_end.toISOString().split('T')[0],
      proj.budget_total,
      proj.budget_spent,
      proj.status,
      proj.description
    );
  });

  // Insert phases for each project
  const phasesStmt = db.prepare(`
    INSERT INTO phases (project_id, phase_name, phase_number, planned_start, planned_end, actual_start, actual_end, progress_percentage, status, budget, spent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const phases = [
    // Project 1 phases
    { projectId: 'PROJ-2024-001', name: 'Foundation & Excavation', num: 1, progress: 100, status: 'COMPLETED', budget: 800000, spent: 850000 },
    { projectId: 'PROJ-2024-001', name: 'Structural Steel', num: 2, progress: 85, status: 'IN_PROGRESS', budget: 1600000, spent: 1400000 },
    { projectId: 'PROJ-2024-001', name: 'MEP Systems', num: 3, progress: 40, status: 'IN_PROGRESS', budget: 1200000, spent: 600000 },
    { projectId: 'PROJ-2024-001', name: 'Interior & Finishes', num: 4, progress: 0, status: 'PENDING', budget: 800000, spent: 0 },
    // Project 2 phases
    { projectId: 'PROJ-2024-002', name: 'Site Prep & Foundations', num: 1, progress: 100, status: 'COMPLETED', budget: 1500000, spent: 1450000 },
    { projectId: 'PROJ-2024-002', name: 'Building Structure', num: 2, progress: 100, status: 'COMPLETED', budget: 3200000, spent: 3150000 },
    { projectId: 'PROJ-2024-002', name: 'Systems & Utilities', num: 3, progress: 100, status: 'COMPLETED', budget: 1800000, spent: 1850000 },
    { projectId: 'PROJ-2024-002', name: 'Final Inspections', num: 4, progress: 95, status: 'IN_PROGRESS', budget: 2100000, spent: 1750000 },
    // Project 3 phases
    { projectId: 'PROJ-2024-003', name: 'Site Mobilization', num: 1, progress: 40, status: 'IN_PROGRESS', budget: 400000, spent: 160000 },
    { projectId: 'PROJ-2024-003', name: 'Infrastructure Build', num: 2, progress: 0, status: 'PENDING', budget: 1400000, spent: 0 },
    { projectId: 'PROJ-2024-003', name: 'Testing & Commissioning', num: 3, progress: 0, status: 'PENDING', budget: 1000000, spent: 0 }
  ];

  phases.forEach(phase => {
    const startDate = new Date(sixMonthsAgo.getTime() + (phase.num - 1) * 45 * 24 * 60 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + 45 * 24 * 60 * 60 * 1000);
    const actualStart = phase.status !== 'PENDING' ? startDate : null;
    const actualEnd = phase.progress === 100 ? endDate : null;

    phasesStmt.run(
      phase.projectId,
      phase.name,
      phase.num,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0],
      actualStart?.toISOString().split('T')[0] || null,
      actualEnd?.toISOString().split('T')[0] || null,
      phase.progress,
      phase.status,
      phase.budget,
      phase.spent
    );
  });

  // Insert timeline events
  const eventsStmt = db.prepare(`
    INSERT INTO timeline_events (project_id, event_type, event_title, event_date, description, impact_days, severity)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const events = [
    { projectId: 'PROJ-2024-001', type: 'DELAY', title: 'Steel delivery delayed', date: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000), days: 7, severity: 'MEDIUM' },
    { projectId: 'PROJ-2024-001', type: 'MILESTONE', title: 'Steel structure 50% complete', date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), days: 0, severity: 'LOW' },
    { projectId: 'PROJ-2024-002', type: 'MILESTONE', title: 'Building structure completed', date: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), days: 0, severity: 'LOW' },
    { projectId: 'PROJ-2024-002', type: 'BUDGET_ALERT', title: 'Phase 2 budget variance +5%', date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000), days: 0, severity: 'MEDIUM' },
    { projectId: 'PROJ-2024-003', type: 'START', title: 'Project commenced', date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), days: 0, severity: 'LOW' }
  ];

  events.forEach(event => {
    eventsStmt.run(
      event.projectId,
      event.type,
      event.title,
      event.date.toISOString(),
      `${event.type} event - ${event.title}`,
      event.days,
      event.severity
    );
  });
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}
