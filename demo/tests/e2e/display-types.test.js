// E2E Testing Integration - Phase 2B
// Tests the full pipeline: HTML → Extract → Preprocess → Process

import { TestRunner } from '../../src/utils/test-runner.js';
import { runFullPipeline } from '../../src/utils/processor.js';

describe('E2E Testing Integration', () => {
  test('should import plugin modules successfully', async () => {
    const { preprocessData, processData } = await import('../../src/utils/processor.js');
    expect(preprocessData).toBeDefined();
    expect(processData).toBeDefined();
  });
  
  test('should run full pipeline on TableDemo', async () => {
    const testRunner = new TestRunner();
    const result = await testRunner.testComponent('TableDemo');
    expect(result.success).toBe(true);
    expect(result.extractedJSON).toBeDefined();
    expect(result.processedData).toBeDefined();
  });
  
  test('should validate expected behaviors', async () => {
    // Create mock table element for testing
    const tableElement = document.createElement('div');
    tableElement.style.display = 'table';
    tableElement.innerHTML = '<div style="display: table-row"><div style="display: table-cell">Cell</div></div>';
    
    const result = await runFullPipeline(tableElement);
    expect(result.success).toBe(true);
    expect(result.processed.display).toBe('table');
    expect(result.processed.fallbackBehavior).toBe('grey-box-placeholder');
  });

  test('should handle pipeline errors gracefully', async () => {
    const invalidElement = null;
    const result = await runFullPipeline(invalidElement);
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  test('should validate core processing logic', async () => {
    const flexElement = document.createElement('div');
    flexElement.style.display = 'flex';
    flexElement.style.flexDirection = 'row';
    
    const result = await runFullPipeline(flexElement);
    expect(result.success).toBe(true);
    expect(result.processed.layoutMode).toBe('HORIZONTAL');
  });
});