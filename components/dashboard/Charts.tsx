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
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartDataPoint, DailyTotal } from '@/lib/types';
import { getChartColors, formatDateShort } from '@/lib/metrics';

interface BaseChartProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

function ChartContainer({ title, description, children }: BaseChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-[350px]" role="img" aria-label={title}>
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

interface DailyTotalsChartProps {
  data: DailyTotal[];
}

export function DailyTotalsChart({ data }: DailyTotalsChartProps) {
  return (
    <ChartContainer 
      title="Daily Total Miles" 
      description="Combined miles run by all runners each day"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
            label={{ 
              value: 'Miles', 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: 'hsl(var(--muted-foreground))' }
            }}
          />
          <Tooltip 
            labelFormatter={formatDateShort}
            contentStyle={{ 
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Bar 
            dataKey="miles" 
            fill="hsl(var(--primary))" 
            radius={[4, 4, 0, 0]}
            name="Total Miles"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

interface MilesByPersonChartProps {
  data: ChartDataPoint[];
  persons: string[];
}

export function MilesByPersonChart({ data, persons }: MilesByPersonChartProps) {
  const colors = getChartColors(persons.length);

  return (
    <ChartContainer 
      title="Miles by Person" 
      description="Daily miles run by each person"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
            label={{ 
              value: 'Miles', 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: 'hsl(var(--muted-foreground))' }
            }}
          />
          <Tooltip 
            labelFormatter={formatDateShort}
            contentStyle={{ 
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend />
          {persons.map((person, index) => (
            <Line
              key={person}
              type="monotone"
              dataKey={person}
              stroke={colors[index]}
              strokeWidth={2}
              dot={{ fill: colors[index], strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

interface CumulativeMilesChartProps {
  data: ChartDataPoint[];
  persons: string[];
}

export function CumulativeMilesChart({ data, persons }: CumulativeMilesChartProps) {
  const colors = getChartColors(persons.length);

  return (
    <ChartContainer 
      title="Cumulative Miles Over Time" 
      description="Running total of miles for each person"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
            label={{ 
              value: 'Cumulative Miles', 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: 'hsl(var(--muted-foreground))' }
            }}
          />
          <Tooltip 
            labelFormatter={formatDateShort}
            contentStyle={{ 
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Legend />
          {persons.map((person, index) => (
            <Area
              key={person}
              type="monotone"
              dataKey={person}
              stroke={colors[index]}
              fill={colors[index]}
              fillOpacity={0.1}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

interface PersonBarChartProps {
  data: { person: string; totalMiles: number }[];
}

export function PersonTotalsChart({ data }: PersonBarChartProps) {
  const colors = getChartColors(data.length);
  const chartData = data.map((item, index) => ({
    ...item,
    fill: colors[index],
  }));

  return (
    <ChartContainer 
      title="Total Miles by Person" 
      description="Overall miles run by each person"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={chartData} 
          layout="vertical"
          margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            type="number"
            className="text-xs"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            label={{ 
              value: 'Total Miles', 
              position: 'insideBottom',
              offset: -5,
              style: { fill: 'hsl(var(--muted-foreground))' }
            }}
          />
          <YAxis 
            type="category"
            dataKey="person"
            className="text-xs"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            width={70}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Bar 
            dataKey="totalMiles" 
            radius={[0, 4, 4, 0]}
            name="Total Miles"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
