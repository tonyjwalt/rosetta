/**
 * @fileoverview Number conversion and validation utilities
 * @module @rosetta/utils/number
 */

/** Checks if a value is a positive number (after conversion if string) */
export function isPositiveNumber(value: number | string | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'number') return value > 0;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  }
  return false;
}

/** Converts a value to number (handling string conversion) */
export function toNumber(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}
