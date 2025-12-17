import {
  RunEntry,
  PersonMetrics,
  OverallMetrics,
  DailyTotal,
  ChartDataPoint,
} from './types';

/**
 * Calculate metrics for a specific person
 */
export function calculatePersonMetrics(data: RunEntry[], person: string): PersonMetrics {
  const personRuns = data.filter((entry) => entry.person === person);
  
  if (personRuns.length === 0) {
    return {
      person,
      totalMiles: 0,
      averageMiles: 0,
      minMiles: 0,
      maxMiles: 0,
      runCount: 0,
      runs: [],
    };
  }
  
  const miles = personRuns.map((r) => r.miles);
  const totalMiles = miles.reduce((sum, m) => sum + m, 0);
  
  return {
    person,
    totalMiles: Math.round(totalMiles * 100) / 100,
    averageMiles: Math.round((totalMiles / miles.length) * 100) / 100,
    minMiles: Math.min(...miles),
    maxMiles: Math.max(...miles),
    runCount: personRuns.length,
    runs: personRuns.sort((a, b) => a.date.localeCompare(b.date)),
  };
}

/**
 * Calculate metrics for all persons
 */
export function calculateAllPersonMetrics(data: RunEntry[]): PersonMetrics[] {
  const persons = [...new Set(data.map((entry) => entry.person))];
  return persons
    .map((person) => calculatePersonMetrics(data, person))
    .sort((a, b) => b.totalMiles - a.totalMiles);
}

/**
 * Calculate overall metrics for all data
 */
export function calculateOverallMetrics(data: RunEntry[]): OverallMetrics {
  if (data.length === 0) {
    return {
      totalMiles: 0,
      averageMiles: 0,
      minMiles: 0,
      maxMiles: 0,
      totalRuns: 0,
      uniqueRunners: 0,
      dateRange: { start: '', end: '' },
    };
  }
  
  const miles = data.map((r) => r.miles);
  const totalMiles = miles.reduce((sum, m) => sum + m, 0);
  const dates = data.map((r) => r.date).sort();
  const uniqueRunners = new Set(data.map((r) => r.person)).size;
  
  return {
    totalMiles: Math.round(totalMiles * 100) / 100,
    averageMiles: Math.round((totalMiles / data.length) * 100) / 100,
    minMiles: Math.min(...miles),
    maxMiles: Math.max(...miles),
    totalRuns: data.length,
    uniqueRunners,
    dateRange: {
      start: dates[0],
      end: dates[dates.length - 1],
    },
  };
}

/**
 * Get daily totals for all runners combined
 */
export function getDailyTotals(data: RunEntry[]): DailyTotal[] {
  const dailyMap = new Map<string, number>();
  
  for (const entry of data) {
    const current = dailyMap.get(entry.date) || 0;
    dailyMap.set(entry.date, current + entry.miles);
  }
  
  return Array.from(dailyMap.entries())
    .map(([date, miles]) => ({ date, miles: Math.round(miles * 100) / 100 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get chart data with miles per person per date
 */
export function getChartDataByPerson(data: RunEntry[]): ChartDataPoint[] {
  const persons = [...new Set(data.map((entry) => entry.person))];
  const dates = [...new Set(data.map((entry) => entry.date))].sort();
  
  return dates.map((date) => {
    const point: ChartDataPoint = { date };
    
    for (const person of persons) {
      const entry = data.find((e) => e.date === date && e.person === person);
      point[person] = entry ? entry.miles : 0;
    }
    
    return point;
  });
}

/**
 * Get cumulative miles over time for each person
 */
export function getCumulativeData(data: RunEntry[]): ChartDataPoint[] {
  const persons = [...new Set(data.map((entry) => entry.person))];
  const dates = [...new Set(data.map((entry) => entry.date))].sort();
  
  const cumulatives: Record<string, number> = {};
  persons.forEach((p) => (cumulatives[p] = 0));
  
  return dates.map((date) => {
    const point: ChartDataPoint = { date };
    
    for (const person of persons) {
      const entry = data.find((e) => e.date === date && e.person === person);
      if (entry) {
        cumulatives[person] += entry.miles;
      }
      point[person] = Math.round(cumulatives[person] * 100) / 100;
    }
    
    return point;
  });
}

/**
 * Format date for display
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format date short (for charts)
 */
export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get unique persons from data
 */
export function getUniquePersons(data: RunEntry[]): string[] {
  return [...new Set(data.map((entry) => entry.person))].sort();
}

/**
 * Generate distinct colors for chart lines
 */
export function getChartColors(count: number): string[] {
  const baseColors = [
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#84cc16', // lime
    '#f97316', // orange
    '#6366f1', // indigo
  ];
  
  // If we need more colors than base, cycle through
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    colors.push(baseColors[i % baseColors.length]);
  }
  
  return colors;
}
