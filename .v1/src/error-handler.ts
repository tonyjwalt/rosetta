/// <reference types="@figma/plugin-typings" />

/**
 * Centralized Error Handling System
 * 
 * Philosophy: "Create as close to the capture as possible, let user finish manually if needed"
 * - Continue processing on failures, collect issues, show summary
 * - Always show fallback usage
 * - Centralized debug flag logic
 */

// @ts-ignore - process.env is replaced by Rollup at build time
const DEBUG = process.env.NODE_ENV === 'development';

export interface ProcessingIssue {
  type: 'fallback' | 'warning' | 'error' | 'skip';
  category: 'font' | 'validation' | 'conversion' | 'figma-api' | 'layout';
  message: string;
  context?: string;
  originalValue?: any;
  fallbackValue?: any;
}

class ErrorReporter {
  private issues: ProcessingIssue[] = [];
  private nodesCreated = 0;
  private nodesSkipped = 0;

  // === ISSUE COLLECTION ===
  
  reportFallback(category: ProcessingIssue['category'], message: string, originalValue?: any, fallbackValue?: any, context?: string): void {
    this.issues.push({
      type: 'fallback',
      category,
      message,
      context,
      originalValue,
      fallbackValue
    });
    
    this.log('FALLBACK', `${message}${fallbackValue ? ` → using "${fallbackValue}"` : ''}`, context);
  }

  reportWarning(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({
      type: 'warning',
      category,
      message,
      context
    });
    
    this.log('WARNING', message, context);
  }

  reportError(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({
      type: 'error',
      category,
      message,
      context
    });
    
    this.log('ERROR', message, context);
  }

  reportSkip(category: ProcessingIssue['category'], message: string, context?: string): void {
    this.issues.push({
      type: 'skip',
      category,
      message,
      context
    });
    
    this.nodesSkipped++;
    this.log('SKIP', message, context);
  }

  // === NODE TRACKING ===
  
  incrementNodesCreated(): void {
    this.nodesCreated++;
  }

  // === LOGGING ===
  
  private log(level: string, message: string, context?: string): void {
    const prefix = `[JSON-to-Layers ${level}]`;
    const fullMessage = context ? `${message} (${context})` : message;
    
    if (DEBUG) {
      console.warn(`${prefix} ${fullMessage}`);
    } else if (level === 'FALLBACK' || level === 'ERROR') {
      // Always show fallbacks and errors in production
      console.warn(`${prefix} ${fullMessage}`);
    }
  }

  // === SUMMARY ===
  
  showSummary(): void {
    const totalIssues = this.issues.length;
    
    if (DEBUG) {
      console.log('\n=== PROCESSING SUMMARY ===');
      console.log(`Nodes created: ${this.nodesCreated}`);
      console.log(`Nodes skipped: ${this.nodesSkipped}`);
      console.log(`Issues encountered: ${totalIssues}`);
      
      if (totalIssues > 0) {
        console.log('\nIssue breakdown:');
        const breakdown = this.getIssueBreakdown();
        Object.keys(breakdown).forEach((key: string) => {
          console.log(`  ${key}: ${breakdown[key]}`);
        });
        
        console.log('\nDetailed issues:');
        this.issues.forEach((issue, index) => {
          console.log(`  ${index + 1}. [${issue.category.toUpperCase()}] ${issue.message}`);
        });
      }
      
      console.log('=== END SUMMARY ===\n');
    } else {
      // Production summary
      if (totalIssues > 0) {
        const fallbackCount = this.issues.filter(i => i.type === 'fallback').length;
        console.log(`[JSON-to-Layers] Created ${this.nodesCreated} nodes with ${fallbackCount} fallbacks used`);
      } else {
        console.log(`[JSON-to-Layers] Successfully created ${this.nodesCreated} nodes`);
      }
    }
    
    // Show Figma notification
    if (this.nodesSkipped > 0) {
      figma.notify(`Created ${this.nodesCreated} nodes, skipped ${this.nodesSkipped} due to errors`);
    } else if (totalIssues > 0) {
      const fallbackCount = this.issues.filter(i => i.type === 'fallback').length;
      figma.notify(`Created ${this.nodesCreated} nodes with ${fallbackCount} fallbacks`);
    } else {
      figma.notify(`Successfully created ${this.nodesCreated} nodes`);
    }
  }

  private getIssueBreakdown(): Record<string, number> {
    const breakdown: Record<string, number> = {};
    this.issues.forEach(issue => {
      const key = `${issue.type}-${issue.category}`;
      breakdown[key] = (breakdown[key] || 0) + 1;
    });
    return breakdown;
  }

  // === RESET ===
  
  reset(): void {
    this.issues = [];
    this.nodesCreated = 0;
    this.nodesSkipped = 0;
  }

  // === GETTERS ===
  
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

// Singleton instance
export const errorReporter = new ErrorReporter();

// === UTILITY FUNCTIONS ===

/**
 * Safely execute a function with error handling
 */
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
      } else {
        return fallback;
      }
    }
    
    return null;
  }
}

/**
 * Retry a function once on failure
 */
export async function retryOnce<T>(
  fn: () => Promise<T> | T,
  category: ProcessingIssue['category'],
  context: string
): Promise<T | null> {
  try {
    return await fn();
  } catch (firstError) {
    try {
      return await fn();
    } catch (secondError) {
      const message = secondError instanceof Error ? secondError.message : String(secondError);
      errorReporter.reportError(category, `Failed after retry: ${message}`, context);
      return null;
    }
  }
}