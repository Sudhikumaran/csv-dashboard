// Types for running data
export interface RunEntry {
  date: string;
  person: string;
  miles: number;
}

export interface ParseResult {
  success: boolean;
  data: RunEntry[];
  errors: string[];
}

export interface PersonMetrics {
  person: string;
  totalMiles: number;
  averageMiles: number;
  minMiles: number;
  maxMiles: number;
  runCount: number;
  runs: RunEntry[];
}

export interface OverallMetrics {
  totalMiles: number;
  averageMiles: number;
  minMiles: number;
  maxMiles: number;
  totalRuns: number;
  uniqueRunners: number;
  dateRange: {
    start: string;
    end: string;
  };
}

export interface DailyTotal {
  date: string;
  miles: number;
}

export interface ChartDataPoint {
  date: string;
  [person: string]: string | number;
}
