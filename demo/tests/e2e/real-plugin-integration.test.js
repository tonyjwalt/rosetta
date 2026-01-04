// Real Plugin Integration Tests
// Tests for importing and using actual plugin modules vs mock modules

import { loadPluginModules, runFullPipeline } from '../../src/utils/processor.js';

describe('Real Plugin Integration', () => {
  test('should import real plugin modules successfully', async () => {
    const modules = await loadPluginModules();
    
    // This will fail initially - we expect real plugin modules
    expect(modules.isReal).toBe(true);
    expect(modules.preprocessData).toBeDefined();
    expect(modules.processData).toBeDefined();
    expect(typeof modules.preprocessData).toBe('function');
    expect(typeof modules.processData).toBe('function');
  });
  
  test('should process with real plugin logic', async () => {
    // Create test element
    const testElement = document.createElement('div');
    testElement.style.display = 'flex';
    testElement.textContent = 'Test Content';
    document.body.appendChild(testElement);
    
    const result = await runFullPipeline(testElement);
    
    // This will fail initially - we expect real plugin processing
    expect(result.isRealPlugin).toBe(true);
    expect(result.preprocessed.figmaLayoutMode).toBeDefined();
    expect(result.success).toBe(true);
    
    // Clean up
    document.body.removeChild(testElement);
  });
  
  test('should fallback gracefully when real plugin unavailable', async () => {
    // This test should pass even in mock mode
    const testElement = document.createElement('table');
    testElement.innerHTML = '<tr><td>Cell</td></tr>';
    document.body.appendChild(testElement);
    
    const result = await runFullPipeline(testElement);
    
    // Should work in either real or fallback mode
    expect(result.success).toBe(true);
    expect(result.preprocessed).toBeDefined();
    
    // Clean up
    document.body.removeChild(testElement);
  });
  
  test('should indicate mode (real vs mock) in results', async () => {
    const modules = await loadPluginModules();
    
    // Should have mode indicator
    expect(modules.isReal !== undefined).toBe(true);
    expect(typeof modules.isReal).toBe('boolean');
  });
});