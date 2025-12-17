# CSV Runner Dashboard

A dashboard to upload running data from CSV files and see stats + charts. Built with Next.js, shadcn/ui, and Recharts.

## What This Does

Upload a CSV with running data (date, person, miles) and get:
- Overall stats (total miles, averages, etc.)
- Per-person breakdowns
- Charts showing progress over time
- A leaderboard

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## CSV Format

Your CSV needs these columns: `date`, `person`, `miles`

Example:
```csv
date,person,miles
2024-01-15,Alice,3.5
2024-01-15,Bob,5.2
2024-01-16,Alice,4.0
```

I included sample files in `sample-data/` to test with.

## Features

- Drag & drop or click to upload CSV
- Validates the file and shows clear errors for bad data
- Two views: Overall (everyone combined) and Per-Person
- Multiple charts: daily totals, cumulative progress, per-person comparisons
- Shows min/max/average for overall and each person

## Tech Stack

- Next.js 14 (App Router)
- shadcn/ui components
- Tailwind CSS
- Recharts for visualizations
- PapaParse for CSV parsing

## Project Structure

```
app/           - Next.js pages and layout
components/
  dashboard/   - Main dashboard components (FileUpload, Charts, etc.)
  ui/          - shadcn/ui base components
lib/           - Utilities (CSV parser, metrics calculations)
sample-data/   - Test CSV files
```

## Assumptions I Made

- Dates can be YYYY-MM-DD or MM/DD/YYYY format
- Miles should be between 0-100 (reasonable for a single run)
- Column names are flexible (e.g., "runner" works for "person")
- Data isn't persisted - refreshing clears everything

## Testing Error Handling

Upload `sample-data/test-with-errors.csv` - it has intentionally bad rows to show how validation works. Valid rows still get processed, and you'll see warnings for the skipped ones.

## What I'd Add With More Time

- Dark mode
- Export functionality  
- Date range filtering
- Local storage to persist data

## Running Production Build

```bash
npm run build
npm start
```
