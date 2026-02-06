/**
 * @fileoverview Safe execution utilities for error handling
 * @module @rosetta/utils/safe-execute
 */

type IssueCategory = 'font' | 'validation' | 'conversion' | 'figma-api' | 'layout';

/** Safely execute a function with error handling */
export async function safeExecute<T>(
  fn: () => Promise<T> | T,
  category: IssueCategory,
  context: string,
  fallback?: T | (() => void)
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[Rosetta ${category.toUpperCase()}] Failed: ${message} (${context})`);
    if (fallback) {
      if (typeof fallback === 'function') {
        (fallback as () => void)();
        return null;
      }
      return fallback;
    }
    return null;
  }
}

/** Retry a function once on failure */
export async function retryOnce<T>(
  fn: () => Promise<T> | T,
  category: IssueCategory,
  context: string
): Promise<T | null> {
  try {
    return await fn();
  } catch {
    try {
      return await fn();
    } catch (secondError) {
      const message = secondError instanceof Error ? secondError.message : String(secondError);
      console.warn(`[Rosetta ${category.toUpperCase()}] Failed after retry: ${message} (${context})`);
      return null;
    }
  }
}
