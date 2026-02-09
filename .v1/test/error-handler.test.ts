/**
 * Error Handler Tests
 * 
 * Tests error reporting, fallback mechanisms, and graceful degradation.
 */

import { errorReporter, safeExecute, retryOnce } from '../src/error-handler';
import type { ProcessingIssue } from '../src/error-handler';

// Mock figma.notify
(global as any).figma = {
  notify: jest.fn()
};

describe('ErrorReporter', () => {
  let consoleSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    errorReporter.reset();
    consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    jest.clearAllMocks();
  });

  afterEach(() => {
    consoleSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('Initialization and Reset', () => {
    it('should initialize with zero counts', () => {
      expect(errorReporter.getNodesCreated()).toBe(0);
      expect(errorReporter.getErrorCount()).toBe(0);
      expect(errorReporter.getIssues()).toHaveLength(0);
    });

    it('should reset all counts and issues', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.reportError('figma-api', 'Test error');
      errorReporter.reportFallback('font', 'Test fallback');
      
      errorReporter.reset();
      
      expect(errorReporter.getNodesCreated()).toBe(0);
      expect(errorReporter.getErrorCount()).toBe(0);
      expect(errorReporter.getIssues()).toHaveLength(0);
    });
  });

  describe('Node Tracking', () => {
    it('should increment nodes created count', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.incrementNodesCreated();
      
      expect(errorReporter.getNodesCreated()).toBe(2);
    });

    it('should track nodes skipped', () => {
      errorReporter.reportSkip('validation', 'Invalid node');
      
      const stats = errorReporter.getStats();
      expect(stats.nodesSkipped).toBe(1);
    });
  });

  describe('Issue Reporting', () => {
    it('should report errors with correct structure', () => {
      errorReporter.reportError('figma-api', 'Node creation failed', 'node-123');
      
      const issues = errorReporter.getIssues();
      expect(issues).toHaveLength(1);
      expect(issues[0]).toEqual({
        type: 'error',
        category: 'figma-api',
        message: 'Node creation failed',
        context: 'node-123'
      });
      expect(errorReporter.getErrorCount()).toBe(1);
    });

    it('should report warnings', () => {
      errorReporter.reportWarning('layout', 'Layout conflict detected');
      
      const issues = errorReporter.getIssues();
      expect(issues[0]).toEqual({
        type: 'warning',
        category: 'layout',
        message: 'Layout conflict detected'
      });
    });

    it('should report fallbacks with original and fallback values', () => {
      errorReporter.reportFallback('font', 'Font not found', 'CustomFont', 'Inter', 'text-node');
      
      const issues = errorReporter.getIssues();
      expect(issues[0]).toEqual({
        type: 'fallback',
        category: 'font',
        message: 'Font not found',
        context: 'text-node',
        originalValue: 'CustomFont',
        fallbackValue: 'Inter'
      });
      expect(errorReporter.getErrorCount()).toBe(0); // Fallbacks don't count as errors
    });

    it('should report skips and increment skip count', () => {
      errorReporter.reportSkip('validation', 'Invalid dimensions');
      
      const issues = errorReporter.getIssues();
      const stats = errorReporter.getStats();
      
      expect(issues[0].type).toBe('skip');
      expect(stats.nodesSkipped).toBe(1);
    });
  });

  describe('Logging Behavior', () => {
    it('should log errors and fallbacks in production mode', () => {
      // Mock production environment
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      errorReporter.reportError('figma-api', 'Test error');
      errorReporter.reportFallback('font', 'Test fallback', 'original', 'fallback');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers ERROR] Test error');
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers FALLBACK] Test fallback → using "fallback"');
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should include context in log messages', () => {
      errorReporter.reportError('validation', 'Invalid width', 'node-456');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers ERROR] Invalid width (node-456)');
    });

    it('should format fallback messages with fallback values', () => {
      errorReporter.reportFallback('font', 'Font missing', 'Arial', 'Inter');
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers FALLBACK] Font missing → using "Inter"');
    });
  });

  describe('Summary Generation', () => {
    it('should show success summary with no issues', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.incrementNodesCreated();
      
      errorReporter.showSummary();
      
      expect(figma.notify).toHaveBeenCalledWith('Successfully created 2 nodes');
    });

    it('should show summary with fallbacks', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.reportFallback('font', 'Font fallback');
      errorReporter.reportFallback('validation', 'Size fallback');
      
      errorReporter.showSummary();
      
      expect(figma.notify).toHaveBeenCalledWith('Created 1 nodes with 2 fallbacks');
    });

    it('should show summary with skipped nodes', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.reportSkip('validation', 'Invalid node');
      
      errorReporter.showSummary();
      
      expect(figma.notify).toHaveBeenCalledWith('Created 1 nodes, skipped 1 due to errors');
    });

    it('should generate issue breakdown', () => {
      errorReporter.reportError('figma-api', 'Error 1');
      errorReporter.reportError('figma-api', 'Error 2');
      errorReporter.reportFallback('font', 'Fallback 1');
      errorReporter.reportWarning('layout', 'Warning 1');
      
      const stats = errorReporter.getStats();
      expect(stats.totalIssues).toBe(4);
    });
  });

  describe('Stats and Getters', () => {
    it('should return correct stats', () => {
      errorReporter.incrementNodesCreated();
      errorReporter.incrementNodesCreated();
      errorReporter.reportError('validation', 'Error');
      errorReporter.reportSkip('figma-api', 'Skip');
      
      const stats = errorReporter.getStats();
      expect(stats).toEqual({
        nodesCreated: 2,
        nodesSkipped: 1,
        totalIssues: 2
      });
    });

    it('should return copy of issues array', () => {
      errorReporter.reportError('figma-api', 'Test error');
      
      const issues1 = errorReporter.getIssues();
      const issues2 = errorReporter.getIssues();
      
      expect(issues1).not.toBe(issues2); // Different array instances
      expect(issues1).toEqual(issues2); // Same content
    });
  });
});

describe('safeExecute', () => {
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    errorReporter.reset();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
  });

  describe('Successful Execution', () => {
    it('should execute sync function and return result', async () => {
      const result = await safeExecute(
        () => 'success',
        'validation',
        'Test operation'
      );
      
      expect(result).toBe('success');
    });

    it('should execute async function and return result', async () => {
      const result = await safeExecute(
        async () => Promise.resolve('async success'),
        'figma-api',
        'Async test operation'
      );
      
      expect(result).toBe('async success');
    });

    it('should handle complex return values', async () => {
      const complexObject = { id: 1, name: 'test', data: [1, 2, 3] };
      
      const result = await safeExecute(
        () => complexObject,
        'conversion',
        'Complex object test'
      );
      
      expect(result).toEqual(complexObject);
    });
  });

  describe('Error Handling', () => {
    it('should catch sync errors and return null', async () => {
      const result = await safeExecute(
        () => {
          throw new Error('Test error');
        },
        'figma-api',
        'Test operation'
      );
      
      expect(result).toBeNull();
      expect(errorReporter.getErrorCount()).toBe(1);
    });

    it('should catch async errors and return null', async () => {
      const result = await safeExecute(
        async () => {
          throw new Error('Async error');
        },
        'validation',
        'Async operation'
      );
      
      expect(result).toBeNull();
      expect(errorReporter.getErrorCount()).toBe(1);
    });

    it('should handle non-Error objects', async () => {
      const result = await safeExecute(
        () => {
          throw 'String error';
        },
        'conversion',
        'String error test'
      );
      
      expect(result).toBeNull();
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers ERROR] Failed: String error (String error test)');
    });

    it('should return fallback value when provided', async () => {
      const result = await safeExecute(
        () => {
          throw new Error('Test error');
        },
        'font',
        'Test with fallback',
        'fallback-value'
      );
      
      expect(result).toBe('fallback-value');
    });

    it('should execute fallback function when provided', async () => {
      const fallbackFn = jest.fn();
      
      const result = await safeExecute(
        () => {
          throw new Error('Test error');
        },
        'layout',
        'Test with fallback function',
        fallbackFn
      );
      
      expect(result).toBeNull();
      expect(fallbackFn).toHaveBeenCalled();
    });
  });
});

describe('retryOnce', () => {
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    errorReporter.reset();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
  });

  describe('Successful Execution', () => {
    it('should execute function successfully on first try', async () => {
      const result = await retryOnce(
        () => 'success',
        'figma-api',
        'First try success'
      );
      
      expect(result).toBe('success');
    });

    it('should execute async function successfully', async () => {
      const result = await retryOnce(
        async () => Promise.resolve('async success'),
        'validation',
        'Async first try'
      );
      
      expect(result).toBe('async success');
    });
  });

  describe('Retry Logic', () => {
    it('should succeed on second try after first failure', async () => {
      let attempts = 0;
      
      const result = await retryOnce(
        () => {
          attempts++;
          if (attempts === 1) {
            throw new Error('First attempt fails');
          }
          return 'success on retry';
        },
        'font',
        'Retry test'
      );
      
      expect(result).toBe('success on retry');
      expect(attempts).toBe(2);
    });

    it('should return null after both attempts fail', async () => {
      const result = await retryOnce(
        () => {
          throw new Error('Always fails');
        },
        'conversion',
        'Both attempts fail'
      );
      
      expect(result).toBeNull();
      expect(errorReporter.getErrorCount()).toBe(1);
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers ERROR] Failed after retry: Always fails (Both attempts fail)');
    });

    it('should handle different errors on each attempt', async () => {
      let attempts = 0;
      
      const result = await retryOnce(
        () => {
          attempts++;
          if (attempts === 1) {
            throw new Error('First error');
          }
          throw new Error('Second error');
        },
        'layout',
        'Different errors'
      );
      
      expect(result).toBeNull();
      expect(consoleWarnSpy).toHaveBeenCalledWith('[JSON-to-Layers ERROR] Failed after retry: Second error (Different errors)');
    });
  });

  describe('Async Retry Logic', () => {
    it('should retry async functions', async () => {
      let attempts = 0;
      
      const result = await retryOnce(
        async () => {
          attempts++;
          if (attempts === 1) {
            throw new Error('Async first failure');
          }
          return 'async retry success';
        },
        'figma-api',
        'Async retry test'
      );
      
      expect(result).toBe('async retry success');
      expect(attempts).toBe(2);
    });
  });
});