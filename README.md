# CSV Runner Dashboard

A modern, interactive dashboard for visualizing running data from CSV files. Built with **Next.js 14**, **shadcn/ui**, **Tailwind CSS**, and **Recharts**.

![Dashboard Preview](https://via.placeholder.com/800x400?text=CSV+Runner+Dashboard)

## 🎯 Project Overview

**Challenge:** Build a CSV Runner Dashboard that allows users to upload running data and view visualizations with summary metrics.

**What I Built:** A full-featured dashboard application that:

- Parses and validates CSV files with robust error handling
- Displays overall statistics and per-person analytics
- Provides multiple chart visualizations (bar charts, line charts, area charts)
- Shows detailed leaderboards and run history tables
- Handles edge cases gracefully with clear error messages

---

## 📋 Table of Contents

1. [Features](#-features)
2. [Assumptions](#-assumptions)
3. [Prerequisites](#-prerequisites)
4. [Setup & Installation](#-setup--installation)
5. [Run & Verify](#-run--verify)
6. [Features & Limitations](#-features--limitations)
7. [Architecture Notes](#-architecture-notes)
8. [Accessibility & UI](#-accessibility--ui)
9. [Sample CSV Format](#-sample-csv-format)

---

## ✨ Features

### Core Functionality

- ✅ **CSV Upload**: Drag-and-drop or click-to-upload interface
- ✅ **Data Validation**: Validates headers, date formats, and numeric values
- ✅ **Error Handling**: Clear error messages for invalid CSV files
- ✅ **Overall View**: Combined metrics for all runners
- ✅ **Per-Person View**: Individual statistics for each runner

### Metrics Computed

- **Total Miles**: Sum of all miles run
- **Average Miles**: Mean miles per run
- **Min/Max Miles**: Shortest and longest runs
- **Run Count**: Total number of runs
- **Unique Runners**: Count of distinct people
- **Date Range**: Start and end dates of data

### Visualizations

1. **Daily Total Miles Chart** (Bar) - Combined daily totals
2. **Total Miles by Person Chart** (Horizontal Bar) - Leaderboard visualization
3. **Miles by Person Over Time** (Line) - Daily trends per person
4. **Cumulative Miles Chart** (Area) - Running totals over time
5. **Individual Run History** (Bar) - Per-person run details
6. **Cumulative Progress** (Line) - Per-person accumulation

---

## 🤔 Assumptions

1. **Date Formats**: Accepts ISO format (YYYY-MM-DD), US format (MM/DD/YYYY), and European format (DD-MM-YYYY)
2. **Miles Range**: Valid miles values must be between 0 and 100 (reasonable for a single run)
3. **Column Names**: Case-insensitive matching; accepts common variations:
   - `date`, `runDate`, `day`
   - `person`, `name`, `runner`, `athlete`
   - `miles`, `distance`, `mileage`
4. **Multiple Runs Per Day**: A person can have multiple runs on the same date
5. **No Persistence**: Data is not stored; it resets on page refresh
6. **Client-Side Processing**: All CSV parsing happens in the browser (no server needed)
7. **File Size**: Maximum file size of 5MB for CSV uploads

---

## 🔧 Prerequisites

- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **Browser**: Modern browser with JavaScript enabled

### Verify Node Version

```bash
node --version  # Should be v18+
npm --version   # Should be v9+
```

---

## 🚀 Setup & Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd csv-runner-dashboard
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup (Optional)

```bash
# Copy example env file (no secrets required for this project)
cp .env.example .env
```

> **Note**: This project does not require any environment variables or API keys.

### 4. Verify Installation

```bash
# Check that all dependencies are installed
npm ls
```

---

## ▶️ Run & Verify

### Start Development Server

```bash
npm run dev
```

The application will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
npm start
```

---

## ✅ Acceptance Criteria Verification

Follow these steps to verify all acceptance criteria:

### Test 1: Valid CSV Upload

1. Open http://localhost:3000
2. Click "Select CSV File" or drag `sample-data/sample-running-data.csv`
3. **Expected**: Dashboard displays with all charts and metrics

### Test 2: Overall View Metrics

1. After uploading, observe the "Overall View" tab (default)
2. **Verify**:
   - Total Miles: 131.30
   - Total Runs: 30
   - Average per Run: 4.38 mi
   - Best Single Run: 6.20 mi
   - Date Range: Jan 1, 2024 — Jan 10, 2024

### Test 3: Per-Person View

1. Click "Per-Person View" tab
2. Select "Alice" from the dropdown
3. **Verify Alice's metrics**:
   - Total Miles: 43.30
   - Run Count: 10
   - Average: 4.33 mi
   - Best: 6.00 mi
   - Min: 3.00 mi

### Test 4: Charts Display

1. In Overall View, verify presence of:
   - ✅ Daily Total Miles bar chart
   - ✅ Total Miles by Person horizontal bar chart
   - ✅ Miles by Person line chart
   - ✅ Cumulative Miles area chart
2. In Per-Person View, verify:
   - ✅ Run History bar chart
   - ✅ Cumulative Progress line chart

### Test 5: Error Handling

1. Click "Upload New File"
2. Upload `sample-data/test-with-errors.csv`
3. **Expected**: Warning banner showing skipped rows with reasons:
   - Row with invalid miles ("invalid_number")
   - Row with empty person name
   - Row with invalid date
   - Row with miles > 100

### Test 6: Invalid File Type

1. Try uploading a non-CSV file (e.g., .txt or .jpg)
2. **Expected**: Error message "Please upload a CSV file"

### Test 7: Missing Headers

1. Create a CSV with wrong headers and upload
2. **Expected**: Error message listing missing required columns

---

## 📊 Features & Limitations

### What Works

- ✅ CSV parsing with multiple date format support
- ✅ Flexible header name matching
- ✅ Real-time metrics calculation
- ✅ Interactive charts with tooltips
- ✅ Responsive design (mobile-friendly)
- ✅ Accessible UI with proper ARIA labels
- ✅ Partial success handling (skips invalid rows)
- ✅ Empty state handling
- ✅ Loading states during file processing

### Known Limitations

- 🔸 No data persistence (refreshing clears data)
- 🔸 No export functionality
- 🔸 No data editing after upload
- 🔸 Limited to 5MB file size
- 🔸 No dark mode (light theme only)

### Future Improvements

- 💡 Add local storage persistence
- 💡 Export to PDF/PNG
- 💡 Dark mode support
- 💡 Goal setting and tracking
- 💡 Date range filtering
- 💡 Data editing capabilities
- 💡 Compare runners feature

---

## 🏗️ Architecture Notes

### Folder Structure

```
csv-runner-dashboard/
├── app/
│   ├── globals.css      # Global styles & CSS variables
│   ├── layout.tsx       # Root layout with metadata
│   └── page.tsx         # Main dashboard page (client component)
├── components/
│   ├── dashboard/
│   │   ├── Charts.tsx       # Recharts visualizations
│   │   ├── FileUpload.tsx   # CSV upload component
│   │   ├── MetricCard.tsx   # Stats display cards
│   │   ├── OverallView.tsx  # Combined metrics view
│   │   ├── PersonView.tsx   # Individual runner view
│   │   └── index.ts         # Barrel exports
│   └── ui/                  # shadcn/ui components
│       ├── alert.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── select.tsx
│       └── tabs.tsx
├── lib/
│   ├── csv-parser.ts    # CSV parsing & validation
│   ├── metrics.ts       # Metrics calculations
│   ├── types.ts         # TypeScript interfaces
│   └── utils.ts         # Utility functions (cn)
└── sample-data/
    ├── sample-running-data.csv  # Full sample (30 records)
    ├── minimal-sample.csv       # Minimal sample (6 records)
    └── test-with-errors.csv     # Test error handling
```

### Key Components

| Component     | Purpose                                              |
| ------------- | ---------------------------------------------------- |
| `page.tsx`    | Main orchestrator, manages state, renders views      |
| `FileUpload`  | Handles drag-drop, file validation, triggers parsing |
| `OverallView` | Displays combined metrics and comparison charts      |
| `PersonView`  | Shows individual runner stats and history            |
| `Charts`      | Reusable chart components using Recharts             |

### State Management

- **Local State Only**: Uses React `useState` and `useMemo`
- **No External State Library**: Keeps complexity low
- **Data Flow**: FileUpload → page.tsx → View Components

### Data Flow

```
CSV File → FileUpload → parseCSV() → ParseResult
                            ↓
              calculateMetrics() → Metrics
                            ↓
         OverallView / PersonView ← Select Person
                            ↓
                    Charts & Tables
```

---

## ♿ Accessibility & UI

### Accessibility Features

- **Semantic HTML**: Proper heading hierarchy (h1, h2, h3)
- **ARIA Labels**: All interactive elements have labels
- **Keyboard Navigation**: Full tab navigation support
- **Focus Indicators**: Visible focus rings on all focusable elements
- **Screen Reader Support**: Descriptive text for charts and tables
- **Color Contrast**: Meets WCAG 2.1 AA standards

### UI/UX Decisions

- **Typography**: Inter font for clarity and readability
- **Spacing**: Consistent 4px base unit (Tailwind defaults)
- **Colors**: Primary blue with semantic colors (green/red for trends)
- **Cards**: Rounded corners with subtle shadows for depth
- **Responsive**: Mobile-first design with breakpoints at `sm`, `md`, `lg`
- **Empty States**: Clear messaging when no data is present
- **Error States**: Red destructive alerts for errors, yellow for warnings
- **Loading States**: Disabled buttons with "Processing..." text

### Focus Management

```css
/* All focusable elements have visible focus rings */
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-ring
focus-visible:ring-offset-2
```

---

## 📁 Sample CSV Format

### Required Columns

| Column   | Type   | Description                                         |
| -------- | ------ | --------------------------------------------------- |
| `date`   | String | Date of run (YYYY-MM-DD, MM/DD/YYYY, or DD-MM-YYYY) |
| `person` | String | Runner's name                                       |
| `miles`  | Number | Distance in miles (0-100)                           |

### Example

```csv
date,person,miles
2024-01-15,Alice,3.5
2024-01-15,Bob,5.2
2024-01-16,Alice,4.0
2024-01-16,Bob,3.8
```

### Sample Files Included

1. **`sample-running-data.csv`** - 30 records, 3 runners, 10 days
2. **`minimal-sample.csv`** - 6 records, 2 runners, 3 days
3. **`test-with-errors.csv`** - Contains intentional errors for testing

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: shadcn/ui
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **CSV Parsing**: PapaParse
- **Icons**: Lucide React
- **Language**: TypeScript

---

## 📝 License

MIT License - feel free to use this code for your own projects.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

Built with ❤️ using Next.js and shadcn/ui
