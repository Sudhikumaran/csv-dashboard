import Papa from 'papaparse';
import { RunEntry, ParseResult } from './types';

// Required headers (case-insensitive)
const REQUIRED_HEADERS = ['date', 'person', 'miles'];

// Normalize header name by lowercasing and trimming
function normalizeHeader(header: string): string {
  return header.toLowerCase().trim().replace(/[_\s]+/g, '');
}

// Check if a header matches one of our expected headers
function matchHeader(header: string): string | null {
  const normalized = normalizeHeader(header);
  
  // Map various header formats to our standard names
  const headerMappings: Record<string, string[]> = {
    'date': ['date', 'rundate', 'day'],
    'person': ['person', 'name', 'runner', 'runnername', 'athlete'],
    'miles': ['miles', 'milesrun', 'distance', 'mileage', 'miles_run', 'milesran'],
  };
  
  for (const [standardName, variations] of Object.entries(headerMappings)) {
    if (variations.includes(normalized)) {
      return standardName;
    }
  }
  
  return null;
}

// Validate date format (accepts multiple formats)
function isValidDate(dateStr: string): boolean {
  if (!dateStr || typeof dateStr !== 'string') return false;
  
  const trimmed = dateStr.trim();
  
  // Try parsing as ISO date (YYYY-MM-DD)
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (isoPattern.test(trimmed)) {
    const date = new Date(trimmed);
    return !isNaN(date.getTime());
  }
  
  // Try MM/DD/YYYY format
  const usPattern = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
  if (usPattern.test(trimmed)) {
    const parts = trimmed.split('/');
    const date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
    return !isNaN(date.getTime());
  }
  
  // Try DD/MM/YYYY format (European)
  const euPattern = /^\d{1,2}-\d{1,2}-\d{4}$/;
  if (euPattern.test(trimmed)) {
    const parts = trimmed.split('-');
    const date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    return !isNaN(date.getTime());
  }
  
  return false;
}

// Normalize date to YYYY-MM-DD format
function normalizeDate(dateStr: string): string {
  const trimmed = dateStr.trim();
  
  // ISO format - already correct
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  
  // US format MM/DD/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    const month = parts[0].padStart(2, '0');
    const day = parts[1].padStart(2, '0');
    return `${parts[2]}-${month}-${day}`;
  }
  
  // European format DD-MM-YYYY
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(trimmed)) {
    const parts = trimmed.split('-');
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    return `${parts[2]}-${month}-${day}`;
  }
  
  return trimmed;
}

// Validate miles value
function isValidMiles(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return false;
  
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  if (typeof numValue !== 'number' || isNaN(numValue)) return false;
  
  // Miles should be positive and reasonable (let's say max 100 miles per run)
  return numValue > 0 && numValue <= 100;
}

// Validate person name
function isValidPerson(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 100;
}

export function parseCSV(fileContent: string): ParseResult {
  const errors: string[] = [];
  const data: RunEntry[] = [];
  
  // Handle empty input
  if (!fileContent || fileContent.trim() === '') {
    return {
      success: false,
      data: [],
      errors: ['CSV file is empty'],
    };
  }
  
  // Parse CSV using PapaParse
  const parseResult = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });
  
  // Check for parsing errors
  if (parseResult.errors.length > 0) {
    const criticalErrors = parseResult.errors.filter(
      (e) => e.type === 'Quotes' || e.type === 'FieldMismatch'
    );
    if (criticalErrors.length > 0) {
      return {
        success: false,
        data: [],
        errors: criticalErrors.map((e) => `Row ${e.row}: ${e.message}`),
      };
    }
  }
  
  // Validate headers
  const headers = parseResult.meta.fields || [];
  if (headers.length === 0) {
    return {
      success: false,
      data: [],
      errors: ['No headers found in CSV file'],
    };
  }
  
  // Map actual headers to our standard names
  const headerMap: Record<string, string> = {};
  const foundHeaders: Set<string> = new Set();
  
  for (const header of headers) {
    const match = matchHeader(header);
    if (match) {
      headerMap[header] = match;
      foundHeaders.add(match);
    }
  }
  
  // Check for missing required headers
  const missingHeaders = REQUIRED_HEADERS.filter((h) => !foundHeaders.has(h));
  if (missingHeaders.length > 0) {
    return {
      success: false,
      data: [],
      errors: [
        `Missing required columns: ${missingHeaders.join(', ')}. ` +
        `Expected columns: date, person, miles. ` +
        `Found columns: ${headers.join(', ')}`,
      ],
    };
  }
  
  // Find the actual header names for our required fields
  const dateHeader = Object.entries(headerMap).find(([, v]) => v === 'date')?.[0];
  const personHeader = Object.entries(headerMap).find(([, v]) => v === 'person')?.[0];
  const milesHeader = Object.entries(headerMap).find(([, v]) => v === 'miles')?.[0];
  
  if (!dateHeader || !personHeader || !milesHeader) {
    return {
      success: false,
      data: [],
      errors: ['Could not map CSV columns to required fields'],
    };
  }
  
  // Process each row
  const rows = parseResult.data as Record<string, unknown>[];
  
  if (rows.length === 0) {
    return {
      success: false,
      data: [],
      errors: ['CSV file contains no data rows'],
    };
  }
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2; // +2 because of 0-index and header row
    const rowErrors: string[] = [];
    
    // Get values
    const dateValue = row[dateHeader] as string;
    const personValue = row[personHeader] as string;
    const milesValue = row[milesHeader];
    
    // Validate date
    if (!isValidDate(dateValue)) {
      rowErrors.push(`Invalid date "${dateValue}" (expected format: YYYY-MM-DD or MM/DD/YYYY)`);
    }
    
    // Validate person
    if (!isValidPerson(personValue)) {
      rowErrors.push(`Invalid or empty person name`);
    }
    
    // Validate miles
    if (!isValidMiles(milesValue)) {
      rowErrors.push(`Invalid miles value "${milesValue}" (must be a positive number between 0 and 100)`);
    }
    
    if (rowErrors.length > 0) {
      errors.push(`Row ${rowNum}: ${rowErrors.join('; ')}`);
    } else {
      data.push({
        date: normalizeDate(dateValue),
        person: (personValue as string).trim(),
        miles: parseFloat(milesValue as string),
      });
    }
  }
  
  // If all rows had errors, return failure
  if (data.length === 0 && errors.length > 0) {
    return {
      success: false,
      data: [],
      errors,
    };
  }
  
  // Return partial success if some rows were valid
  return {
    success: true,
    data,
    errors,
  };
}
