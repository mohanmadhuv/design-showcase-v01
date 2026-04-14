import Papa from 'papaparse';
import fs from 'fs';
import path from 'path';

/**
 * Generic CSV parser that reads and parses CSV files with optional field transformation
 */
export async function parseCSV<T>(
  filePath: string,
  transformer?: (row: any) => T
): Promise<T[]> {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    return new Promise((resolve, reject) => {
      Papa.parse(fileContent, {
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
            return;
          }

          const [headerRow, ...dataRows] = results.data as any[];

          if (!headerRow) {
            resolve([]);
            return;
          }

          const parsedData = dataRows
            .filter((row) => Object.values(row).some((val) => val !== ''))
            .map((row) => {
              const obj: any = {};
              headerRow.forEach((header: string, index: number) => {
                obj[header] = row[index] || '';
              });
              return transformer ? transformer(obj) : obj;
            });

          resolve(parsedData);
        },
        error: (error: any) => {
          reject(new Error(`CSV parsing failed: ${error.message}`));
        },
      });
    });
  } catch (error) {
    throw new Error(`Failed to read CSV file at ${filePath}: ${error}`);
  }
}

/**
 * Parse a comma-separated string into an array of trimmed strings
 */
export function parseArrayField(value: string): string[] {
  if (!value || typeof value !== 'string') {
    return [];
  }
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/**
 * Parse a string value into a number
 */
export function parseNumberField(value: string | number): number {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
}

/**
 * Convert kebab-case to camelCase
 */
export function kebabToCamelCase(str: string): string {
  return str.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
}

/**
 * Transform CSV row with kebab-case headers to camelCase object
 */
export function transformCsvRow(row: any): any {
  const transformed: any = {};
  Object.entries(row).forEach(([key, value]) => {
    const camelKey = kebabToCamelCase(key);
    transformed[camelKey] = value;
  });
  return transformed;
}
