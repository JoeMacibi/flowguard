# ConstructionMetrics

A comprehensive construction project delivery tracking and analytics platform built with Next.js, TypeScript, and SQLite.

## Features

- **Multi-Project Dashboard**: Monitor multiple construction projects simultaneously
- **Phase Tracking**: Track project phases with detailed progress metrics
- **Budget Analytics**: Real-time budget tracking with variance analysis
- **Timeline Management**: Event-based project timeline with impact analysis
- **Risk Detection**: Automatic identification of at-risk projects
- **Velocity Metrics**: Track project velocity and completion rates
- **Portfolio View**: Aggregate metrics across all active projects

## Tech Stack

- **Framework**: Next.js 16 with TypeScript
- **Database**: SQLite with better-sqlite3
- **Styling**: Tailwind CSS
- **UI**: React components with responsive design

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## API Endpoints

- `GET /api/projects` - Get all projects with metrics
- `GET /api/projects/[id]` - Get detailed project data
- `GET /api/dashboard` - Get portfolio-level analytics

## Data Structure

### Projects
- Project metadata and budget tracking
- Status management (Active, Near Completion, Completed)
- Client information and project description

### Phases
- Multi-phase project breakdown
- Progress tracking per phase
- Budget allocation and spend tracking
- Timeline management with actual vs planned dates

### Timeline Events
- Project milestones and delays
- Budget alerts and notifications
- Impact analysis on project schedule

## Sample Data

The application includes pre-populated sample data:
- 3 active construction projects
- Multiple phases per project with varied completion states
- Budget tracking with variance scenarios
- Timeline events demonstrating real-world project challenges

## Key Metrics

- **Overall Progress**: Aggregated completion across all phases
- **Budget Variance**: Real-time budget vs actual comparison
- **On-Time Delivery**: Phase completion vs planned dates
- **Risk Scoring**: Automatic identification of budget or schedule risks
- **Velocity Trends**: Project momentum and phase completion rates

## Database

SQLite database is automatically initialized with:
- `projects` table for project metadata
- `phases` table for project phase breakdown
- `timeline_events` table for event tracking
- Automatic schema creation and sample data seeding
