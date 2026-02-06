/**
 * @fileoverview Object manipulation utilities
 * @module @rosetta/utils/object
 */

/** Removes undefined properties from an object */
export function removeUndefinedProperties<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  
  for (const key in obj) {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  
  return result;
}
