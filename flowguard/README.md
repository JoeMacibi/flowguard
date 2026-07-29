# FlowGuard

A production-ready utility meter telemetry and leak detection system built with Next.js, TypeScript, and SQLite.

## Features

- **Real-time Meter Monitoring**: Track water/utility consumption across multiple meters
- **Anomaly Detection**: Identifies unusual flow patterns and potential leaks
- **Alert System**: Categorized alerts with severity levels and leak probability scoring
- **Detailed Analytics**: Per-meter flow rates, temperature, pressure, and consumption metrics
- **Risk Scoring**: Automatic risk level assessment for each meter based on anomalies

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

- `GET /api/meters` - Get all meters with statistics
- `GET /api/meters/[id]` - Get detailed meter data and readings
- `GET /api/alerts` - Get all alerts with statistics

## How It Works

1. **Data Collection**: The system seeds with 30 days of realistic meter telemetry
2. **Analysis**: Tracks flow rates, consumption, temperature, and pressure
3. **Anomaly Detection**: Identifies unusual patterns and alerts
4. **Alerting**: Generates alerts with leak probability scoring
5. **Visualization**: Dashboard displays metrics, alerts, and meter status

## Database

SQLite database is automatically initialized on first run with meter readings and alerts tables.
