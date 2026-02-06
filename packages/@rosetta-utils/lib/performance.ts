/**
 * @fileoverview Performance monitoring utilities
 * @module @rosetta/utils/performance
 */

export interface PerformanceMetrics {
  operation: string;
  duration: number;
  nodeCount?: number;
  depth?: number;
}

export class PerformanceLogger {
  static time<T>(operation: string, fn: () => T): T {
    const start = Date.now();
    const result = fn();
    const duration = Date.now() - start;
    this.logMetrics({ operation, duration });
    return result;
  }
  
  static async timeAsync<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    const result = await fn();
    const duration = Date.now() - start;
    this.logMetrics({ operation, duration });
    return result;
  }
  
  static logMetrics(metrics: PerformanceMetrics): void {
    const { operation, duration, nodeCount, depth } = metrics;
    
    if (duration > 5000) {
      console.warn(`⚠️ Slow operation: ${operation} took ${duration.toFixed(1)}ms`);
    } else if (duration > 1000) {
      console.log(`⏱️ ${operation}: ${duration.toFixed(1)}ms`);
    }
    
    if (nodeCount && nodeCount > 500) {
      console.warn(`⚠️ Large dataset: ${nodeCount} nodes`);
    }
    
    if (depth && depth > 50) {
      console.warn(`⚠️ Deep nesting: ${depth} levels`);
    }
  }
}
