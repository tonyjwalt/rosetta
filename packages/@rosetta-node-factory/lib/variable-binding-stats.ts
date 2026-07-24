/**
 * Variable Binding Stats Tracker
 * 
 * Module-level counter that tracks variable binding activity per processing run.
 * Resets at the start of each run via reset().
 */

export interface VariableBindingSummary {
  total: number;
  existing: number;
  created: number;
}

let existing = 0;
let created = 0;

export function reset(): void {
  existing = 0;
  created = 0;
}

export function incrementExisting(): void {
  existing++;
}

export function incrementCreated(): void {
  created++;
}

export function getSummary(): VariableBindingSummary | null {
  const total = existing + created;
  if (total === 0) return null;
  return { total, existing, created };
}
