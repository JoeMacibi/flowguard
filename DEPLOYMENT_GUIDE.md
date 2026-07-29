# Analytics Projects - Deployment Guide

## Project 1: FlowGuard
**Location**: `/vercel/share/v0-project/flowguard`  
**Description**: Utility meter telemetry and leak detection system

### Features
- Real-time meter consumption tracking
- Anomaly detection with leak probability scoring
- Multi-meter dashboard with risk assessment
- Detailed meter analytics with historical readings

### Tech Stack
- Next.js 16 + TypeScript
- SQLite database (auto-seeded with 30 days of data)
- Tailwind CSS

### Build Status
✅ Production build successful  
✅ All routes configured and working  
✅ Database schema initialized with sample data  
✅ Git repository initialized

### Running Locally
```bash
cd flowguard
npm install
npm run dev
# Open http://localhost:3000
```

### Build & Deploy
```bash
npm run build
npm start
```

---

## Project 2: ConstructionMetrics
**Location**: `/vercel/share/v0-project/construction-metrics`  
**Description**: Multi-project construction delivery tracking and analytics

### Features
- Portfolio-level project management
- Phase-based progress tracking
- Budget vs actual analytics
- Timeline event management
- At-risk project identification

### Tech Stack
- Next.js 16 + TypeScript
- SQLite database (auto-seeded with 3 active projects)
- Tailwind CSS

### Build Status
✅ Production build successful  
✅ All routes configured and working  
✅ Database schema initialized with sample data  
✅ Git repository initialized

### Running Locally
```bash
cd construction-metrics
npm install
npm run dev
# Open http://localhost:3000
```

### Build & Deploy
```bash
npm run build
npm start
```

---

## Deployment Options

Both projects are production-ready and can be deployed to:

1. **Vercel** (Recommended)
   - Zero-config deployment
   - Automatic builds on git push
   - Environment variables management

2. **Other Node.js Hosts**
   - AWS EC2
   - Heroku
   - Railway
   - Digital Ocean
   - Self-hosted servers

## Database Note
Both applications use SQLite with WAL mode enabled for production stability. The database file is created automatically in the `data/` directory on first run.

## Key Metrics

### FlowGuard
- 3 meters with 30 days of hourly readings
- 1,440+ data points per meter
- Multiple alert types with severity levels
- Real-time anomaly detection

### ConstructionMetrics
- 3 active projects with varying completion states
- 11 project phases across all projects
- Budget tracking with variance analysis
- 5+ timeline events per project

## No External Dependencies
Both projects use:
- ✅ Local SQLite database
- ✅ Self-contained data
- ✅ No API keys needed
- ✅ No external service dependencies

Perfect for interview demonstrations with instant startup!
