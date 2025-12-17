'use client';

import React, { useState, useMemo } from 'react';
import { FileUpload, OverallView, PersonView } from '@/components/dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ParseResult, RunEntry } from '@/lib/types';
import {
  calculateOverallMetrics,
  calculateAllPersonMetrics,
  getUniquePersons,
} from '@/lib/metrics';
import { Activity, AlertTriangle, RefreshCw, Users, User } from 'lucide-react';

export default function Home() {
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);

  // Compute metrics when data changes
  const { data, persons, overallMetrics, personMetrics } = useMemo(() => {
    if (!parseResult?.data || parseResult.data.length === 0) {
      return {
        data: [] as RunEntry[],
        persons: [] as string[],
        overallMetrics: null,
        personMetrics: [],
      };
    }

    const data = parseResult.data;
    const persons = getUniquePersons(data);
    const overallMetrics = calculateOverallMetrics(data);
    const personMetrics = calculateAllPersonMetrics(data);

    return { data, persons, overallMetrics, personMetrics };
  }, [parseResult]);

  // Get current person's metrics
  const currentPersonMetrics = useMemo(() => {
    if (!selectedPerson || personMetrics.length === 0) return null;
    return personMetrics.find((pm) => pm.person === selectedPerson) || null;
  }, [selectedPerson, personMetrics]);

  const handleDataLoaded = (result: ParseResult) => {
    setParseResult(result);
    // Auto-select first person if available
    if (result.success && result.data.length > 0) {
      const persons = getUniquePersons(result.data);
      if (persons.length > 0) {
        setSelectedPerson(persons[0]);
      }
    }
  };

  const handleReset = () => {
    setParseResult(null);
    setSelectedPerson(null);
  };

  const hasData = parseResult?.success && data.length > 0;

  return (
    <main className="container mx-auto py-8 px-4 max-w-7xl">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2">
              <Activity className="h-6 w-6 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">CSV Runner Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Upload and visualize your running data
              </p>
            </div>
          </div>
          
          {hasData && (
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
              Upload New File
            </Button>
          )}
        </div>
      </header>

      {/* Warning for partial success */}
      {parseResult?.success && parseResult.errors.length > 0 && (
        <Alert className="mb-6 border-yellow-500/50 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" aria-hidden="true" />
          <AlertDescription className="text-yellow-800">
            <strong className="font-semibold">Warning:</strong> Some rows were skipped due to errors.
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">
                View {parseResult.errors.length} skipped rows
              </summary>
              <ul className="mt-2 text-xs font-mono space-y-1">
                {parseResult.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </details>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      {!hasData ? (
        <div className="max-w-xl mx-auto">
          <FileUpload onDataLoaded={handleDataLoaded} />
        </div>
      ) : (
        <Tabs defaultValue="overall" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <TabsList>
              <TabsTrigger value="overall" className="gap-2">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Overall View</span>
              </TabsTrigger>
              <TabsTrigger value="person" className="gap-2">
                <User className="h-4 w-4" aria-hidden="true" />
                <span>Per-Person View</span>
              </TabsTrigger>
            </TabsList>

            {/* Person selector for per-person view */}
            <div className="flex items-center gap-2">
              <label htmlFor="person-select" className="text-sm text-muted-foreground sr-only">
                Select Runner
              </label>
              <Select
                value={selectedPerson || undefined}
                onValueChange={setSelectedPerson}
              >
                <SelectTrigger id="person-select" className="w-[180px]">
                  <SelectValue placeholder="Select runner" />
                </SelectTrigger>
                <SelectContent>
                  {persons.map((person) => (
                    <SelectItem key={person} value={person}>
                      {person}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="overall" className="space-y-6">
            {overallMetrics && (
              <OverallView
                data={data}
                overallMetrics={overallMetrics}
                personMetrics={personMetrics}
              />
            )}
          </TabsContent>

          <TabsContent value="person" className="space-y-6">
            {currentPersonMetrics ? (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-xl font-semibold">{selectedPerson}&apos;s Statistics</h2>
                </div>
                <PersonView metrics={currentPersonMetrics} />
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-4 opacity-50" aria-hidden="true" />
                <p>Select a runner to view their statistics</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Footer */}
      <footer className="mt-12 pt-6 border-t text-center text-sm text-muted-foreground">
        <p>CSV Runner Dashboard • Built with Next.js & shadcn/ui</p>
      </footer>
    </main>
  );
}
