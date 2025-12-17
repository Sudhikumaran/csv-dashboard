'use client';

import React from 'react';
import { RunEntry, OverallMetrics, PersonMetrics } from '@/lib/types';
import { MetricCard, MetricsGrid } from './MetricCard';
import {
  DailyTotalsChart,
  MilesByPersonChart,
  CumulativeMilesChart,
  PersonTotalsChart,
} from './Charts';
import {
  getDailyTotals,
  getChartDataByPerson,
  getCumulativeData,
  getUniquePersons,
  formatDate,
} from '@/lib/metrics';
import { Activity, Users, Calendar, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface OverallViewProps {
  data: RunEntry[];
  overallMetrics: OverallMetrics;
  personMetrics: PersonMetrics[];
}

export function OverallView({ data, overallMetrics, personMetrics }: OverallViewProps) {
  const dailyTotals = getDailyTotals(data);
  const chartDataByPerson = getChartDataByPerson(data);
  const cumulativeData = getCumulativeData(data);
  const persons = getUniquePersons(data);

  return (
    <div className="space-y-6">
      {/* Overall Metrics */}
      <MetricsGrid>
        <MetricCard
          title="Total Miles"
          value={overallMetrics.totalMiles.toFixed(2)}
          description="Combined distance"
          icon={Activity}
        />
        <MetricCard
          title="Total Runs"
          value={overallMetrics.totalRuns}
          description={`${overallMetrics.uniqueRunners} unique runners`}
          icon={Calendar}
        />
        <MetricCard
          title="Average per Run"
          value={`${overallMetrics.averageMiles.toFixed(2)} mi`}
          description="Across all runners"
          icon={Target}
        />
        <MetricCard
          title="Best Single Run"
          value={`${overallMetrics.maxMiles.toFixed(2)} mi`}
          description="Longest distance"
          icon={TrendingUp}
        />
      </MetricsGrid>

      {/* Date Range Info */}
      {overallMetrics.dateRange.start && (
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-muted-foreground">Date Range:</span>
                <span className="font-medium">
                  {formatDate(overallMetrics.dateRange.start)} — {formatDate(overallMetrics.dateRange.end)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-muted-foreground">Runners:</span>
                <span className="font-medium">{persons.join(', ')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DailyTotalsChart data={dailyTotals} />
        <PersonTotalsChart 
          data={personMetrics.map((p) => ({ person: p.person, totalMiles: p.totalMiles }))} 
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MilesByPersonChart data={chartDataByPerson} persons={persons} />
        <CumulativeMilesChart data={cumulativeData} persons={persons} />
      </div>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Runner Leaderboard</CardTitle>
          <CardDescription>Summary statistics for each runner</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table" aria-label="Runner leaderboard">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Rank</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Runner</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total Miles</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Runs</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Avg/Run</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Best</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Min</th>
                </tr>
              </thead>
              <tbody>
                {personMetrics.map((pm, index) => (
                  <tr 
                    key={pm.person} 
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 px-4">
                      <span className={`
                        inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                        ${index === 0 ? 'bg-yellow-100 text-yellow-800' : ''}
                        ${index === 1 ? 'bg-gray-100 text-gray-800' : ''}
                        ${index === 2 ? 'bg-orange-100 text-orange-800' : ''}
                        ${index > 2 ? 'bg-muted text-muted-foreground' : ''}
                      `}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">{pm.person}</td>
                    <td className="text-right py-3 px-4 font-bold text-primary">
                      {pm.totalMiles.toFixed(2)}
                    </td>
                    <td className="text-right py-3 px-4">{pm.runCount}</td>
                    <td className="text-right py-3 px-4">{pm.averageMiles.toFixed(2)}</td>
                    <td className="text-right py-3 px-4 text-green-600">
                      {pm.maxMiles.toFixed(2)}
                    </td>
                    <td className="text-right py-3 px-4 text-muted-foreground">
                      {pm.minMiles.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
