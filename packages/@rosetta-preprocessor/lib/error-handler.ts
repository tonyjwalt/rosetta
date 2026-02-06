/**
 * Centralized Error Handling System
 * 
 * Philosophy: "Create as close to the capture as possible, let user finish manually if needed"
 * - Continue processing on failures, collect issues, show summary
 * - Always show fallback usage
 * - Centralized debug flag logic
 */

const DEBUG = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';

export interface ProcessingIssue {
  type: 'fallback' | 'warning' | 'error' | 'skip';
  category: 'font' | 'validation' | 'conversion' | 'figma-api' | 'layout';
  message: string;
  context?: string;
  originalValue?: unknown;
  fallbackValue?: unknown;
}

class ErrorReporter {
  private issues: ProcessingIssue[] = [];
  private nodesCreated = 0;
  private nodesSkipped = 0;

  reportFallback(category: ProcessingIssue['category'], message: string, originalValue?: unknown, fallbackValue?: unknown, context?: string): void {
    this.issues.push({ type: 'fallback', category, message, context, originalValue, fallbackValue });
    this.log('FALLBACK', `${message}${fallbackValue ? ` → using "${fallbackValue}"` : ''}`, context);
  }

  reportWarning(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({ type: 'warning', category, message, context });
    this.log('WARNING', message, context);
  }

  reportError(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({ type: 'error', category, message, context });
    this.log('ERROR', message, context);
  }

  reportSkip(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({ type: 'skip', category, message, context });
    this.nodesSkipped++;
    this.log('SKIP', message, context);
  }

  incrementNodesCreated(): void {
    this.nodesCreated++;
  }

  private log(level: string, message: string, context?: string): void {
    const prefix = `[Rosetta ${level}]`;
    const fullMessage = context ? `${message} (${context})` : message;
    if (DEBUG || level === 'FALLBACK' || level === 'ERROR') {
      console.warn(`${prefix} ${fullMessage}`);
    }
  }

  getSummary(): { nodesCreated: number; nodesSkipped: number; totalIssues: number; fallbackCount: number } {
    return {
      nodesCreated: this.nodesCreated,
      nodesSkipped: this.nodesSkipped,
      totalIssues: this.issues.length,
      fallbackCount: this.issues.filter(i => i.type === 'fallback').length
    };
  }

  reset(): void {
    this.issues = [];
    this.nodesCreated = 0;
    this.nodesSkipped = 0;
  }

  getIssues(): ProcessingIssue[] {
    return [...this.issues];
  }

  getStats() {
    return {
      nodesCreated: this.nodesCreated,
      nodesSkipped: this.nodesSkipped,
      totalIssues: this.issues.length
    };
  }

  getNodesCreated(): number {
    return this.nodesCreated;
  }

  getErrorCount(): number {
    return this.issues.filter(issue => issue.type === 'error').length;
  }
}

export const errorReporter = new ErrorReporter();

export async function safeExecute<T>(
  fn: () => Promise<T> | T,
  category: ProcessingIssue['category'],
  context: string,
  fallback?: T | (() => void)
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errorReporter.reportError(category, `Failed: ${message}`, context);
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

export async function retryOnce<T>(
  fn: () => Promise<T> | T,
  category: ProcessingIssue['category'],
  context: string
): Promise<T | null> {
  try {
    return await fn();
  } catch {
    try {
      return await fn();
    } catch (secondError) {
      const message = secondError instanceof Error ? secondError.message : String(secondError);
      errorReporter.reportError(category, `Failed after retry: ${message}`, context);
      return null;
    }
  }
}
