'use client';

import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MetricCard, MetricsGrid } from './MetricCard';
import { PersonMetrics, RunEntry } from '@/lib/types';
import { formatDateShort, formatDate } from '@/lib/metrics';
import { Activity, Calendar, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface PersonViewProps {
  metrics: PersonMetrics;
}

export function PersonView({ metrics }: PersonViewProps) {
  // Prepare data for charts
  const runsByDate = metrics.runs.map((run) => ({
    date: run.date,
    miles: run.miles,
  }));

  // Calculate cumulative miles
  let cumulative = 0;
  const cumulativeData = metrics.runs.map((run) => {
    cumulative += run.miles;
    return {
      date: run.date,
      cumulative: Math.round(cumulative * 100) / 100,
    };
  });

  return (
    <div className="space-y-6">
      {/* Person Metrics */}
      <MetricsGrid>
        <MetricCard
          title="Total Miles"
          value={metrics.totalMiles.toFixed(2)}
          description={`${metrics.runCount} total runs`}
          icon={Activity}
        />
        <MetricCard
          title="Average per Run"
          value={`${metrics.averageMiles.toFixed(2)} mi`}
          description="Miles per run"
          icon={Target}
        />
        <MetricCard
          title="Best Run"
          value={`${metrics.maxMiles.toFixed(2)} mi`}
          description="Personal best distance"
          icon={TrendingUp}
        />
        <MetricCard
          title="Shortest Run"
          value={`${metrics.minMiles.toFixed(2)} mi`}
          description="Minimum distance"
          icon={TrendingDown}
        />
      </MetricsGrid>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Individual Runs Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Run History</CardTitle>
            <CardDescription>Miles per run over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" role="img" aria-label={`${metrics.person}'s run history chart`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={runsByDate} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDateShort}
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip
                    labelFormatter={formatDateShort}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar
                    dataKey="miles"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                    name="Miles"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cumulative Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Cumulative Progress</CardTitle>
            <CardDescription>Total miles accumulated over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" role="img" aria-label={`${metrics.person}'s cumulative progress chart`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cumulativeData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDateShort}
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip
                    labelFormatter={formatDateShort}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                    name="Total Miles"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Run History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Run Details</CardTitle>
          <CardDescription>Complete list of all runs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table" aria-label={`${metrics.person}'s run details`}>
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Miles</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Cumulative</th>
                </tr>
              </thead>
              <tbody>
                {metrics.runs.map((run, index) => {
                  const cumulativeAtDate = metrics.runs
                    .slice(0, index + 1)
                    .reduce((sum, r) => sum + r.miles, 0);
                  
                  return (
                    <tr key={`${run.date}-${index}`} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                          {formatDate(run.date)}
                        </div>
                      </td>
                      <td className="text-right py-3 px-4 font-medium">{run.miles.toFixed(2)} mi</td>
                      <td className="text-right py-3 px-4 text-muted-foreground">
                        {cumulativeAtDate.toFixed(2)} mi
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
