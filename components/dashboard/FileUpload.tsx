'use client';

import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { parseCSV } from '@/lib/csv-parser';
import { ParseResult } from '@/lib/types';

interface FileUploadProps {
  onDataLoaded: (result: ParseResult) => void;
}

export function FileUpload({ onDataLoaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setParseError('Please upload a CSV file');
      return;
    }

    // TODO: should probably also check mime type not just extension
    if (file.size > 5 * 1024 * 1024) {
      setParseError('File size must be less than 5MB');
      return;
    }

    setIsLoading(true);
    setParseError(null);
    setFileName(file.name);

    try {
      const content = await file.text();
      const result = parseCSV(content);
      
      if (!result.success) {
        setParseError(result.errors.join('\n'));
      }
      
      onDataLoaded(result);
    } catch (error) {
      setParseError('Failed to read file. Please try again.');
      console.error('File read error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [onDataLoaded]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // Reset input so the same file can be selected again
    e.target.value = '';
  }, [processFile]);

  return (
    <div className="space-y-4">
      <Card 
        className={`border-2 border-dashed transition-colors ${
          isDragging 
            ? 'border-primary bg-primary/5' 
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
      >
        <CardContent className="p-8">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center text-center"
          >
            <div className="mb-4 rounded-full bg-primary/10 p-4">
              <Upload className="h-8 w-8 text-primary" aria-hidden="true" />
            </div>
            
            <h3 className="mb-2 text-lg font-semibold">
              Upload Running Data
            </h3>
            
            <p className="mb-4 text-sm text-muted-foreground max-w-md">
              Drag and drop your CSV file here, or click to browse. 
              The file should have columns: <strong>date</strong>, <strong>person</strong>, and <strong>miles</strong>.
            </p>
            
            <input
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
              id="csv-upload"
              aria-label="Upload CSV file"
            />
            
            <Button 
              variant="outline" 
              disabled={isLoading}
              className="cursor-pointer"
              onClick={() => document.getElementById('csv-upload')?.click()}
              type="button"
            >
              <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
              {isLoading ? 'Processing...' : 'Select CSV File'}
            </Button>
            
            {fileName && (
              <p className="mt-4 text-sm text-muted-foreground">
                Selected: <span className="font-medium text-foreground">{fileName}</span>
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {parseError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Error Parsing CSV</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap font-mono text-xs">
            {parseError}
          </AlertDescription>
        </Alert>
      )}

      <div className="text-xs text-muted-foreground">
        <p className="font-medium mb-1">Expected CSV format:</p>
        <pre className="bg-muted p-2 rounded-md overflow-x-auto">
          date,person,miles{'\n'}
          2024-01-15,Alice,3.5{'\n'}
          2024-01-15,Bob,5.2{'\n'}
          2024-01-16,Alice,4.0
        </pre>
      </div>
    </div>
  );
}
