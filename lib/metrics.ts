import {
  RunEntry,
  PersonMetrics,
  OverallMetrics,
  DailyTotal,
  ChartDataPoint,
} from './types';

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

export function calculateAllPersonMetrics(data: RunEntry[]): PersonMetrics[] {
  const persons = [...new Set(data.map((entry) => entry.person))];
  return persons
    .map((person) => calculatePersonMetrics(data, person))
    .sort((a, b) => b.totalMiles - a.totalMiles); // sort by most miles
}

// overall stats across all runners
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

// for the multi-line chart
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

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// shorter version for chart axis
export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getUniquePersons(data: RunEntry[]): string[] {
  return [...new Set(data.map((entry) => entry.person))].sort();
}

// colors for chart lines - cycles if we have more than 10 people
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
