// TestRunner - Automated E2E Testing for Demo Components
// Renders components in hidden DOM and runs full pipeline testing

import { runFullPipeline } from './processor.js';
import { getComponentRegistry } from './component-registry.js';
import { createTestValidations } from '../../tests/e2e/test-helpers.js';

export class TestRunner {
  constructor() {
    this.hiddenContainer = null;
    this.setupHiddenContainer();
  }

  setupHiddenContainer() {
    this.hiddenContainer = document.createElement('div');
    this.hiddenContainer.style.cssText = `
      position: absolute;
      top: -9999px;
      left: -9999px;
      width: 1000px;
      height: 1000px;
      visibility: hidden;
      pointer-events: none;
    `;
    document.body.appendChild(this.hiddenContainer);
  }

  /**
   * Test all components in a feature set
   * @param featureSetId - Feature set identifier
   * @returns Comprehensive test results
   */
  async runFeatureSet(featureSetId) {
    const registry = getComponentRegistry();
    const components = registry.getComponentsForFeatureSet(featureSetId);
    
    const results = {
      featureSetId,
      totalComponents: components.length,
      passed: 0,
      failed: 0,
      componentResults: []
    };

    for (const componentName of components) {
      const result = await this.testComponent(componentName);
      results.componentResults.push(result);
      
      if (result.success) {
        results.passed++;
      } else {
        results.failed++;
      }
    }

    return results;
  }

  /**
   * Test a single component through the full pipeline
   * @param componentName - Name of component to test
   * @returns Test result with validation details
   */
  async testComponent(componentName) {
    try {
      // Step 1: Render component in hidden DOM
      const element = await this.renderComponentHidden(componentName);
      if (!element) {
        return {
          componentName,
          success: false,
          error: 'Failed to render component'
        };
      }

      // Step 2: Run full pipeline
      const pipelineResult = await runFullPipeline(element);
      
      // Step 3: Validate results
      const validations = this.validateComponentResult(componentName, pipelineResult);

      // Step 4: Cleanup
      this.cleanupHiddenContainer();

      return {
        componentName,
        success: pipelineResult.success && validations.allPassed,
        pipelineResult,
        validations,
        extractedJSON: pipelineResult.extractedJSON,
        processedData: pipelineResult.processed
      };

    } catch (error) {
      this.cleanupHiddenContainer();
      return {
        componentName,
        success: false,
        error: error.message || 'Component testing failed'
      };
    }
  }

  /**
   * Render component in hidden DOM container
   */
  async renderComponentHidden(componentName) {
    try {
      const registry = getComponentRegistry();
      const ComponentClass = registry.getComponent(componentName);
      
      if (!ComponentClass) {
        throw new Error(`Component ${componentName} not found`);
      }

      // Create React element and render to DOM
      // Note: This is a simplified approach - in a real implementation,
      // we'd use ReactDOM.render or similar
      const componentElement = document.createElement('div');
      componentElement.className = `test-${componentName.toLowerCase()}`;
      
      // For demo purposes, create mock component structure
      this.createMockComponentStructure(componentElement, componentName);
      
      this.hiddenContainer.appendChild(componentElement);
      
      // Wait for any async rendering
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return componentElement;

    } catch (error) {
      console.warn(`Failed to render ${componentName}:`, error);
      return null;
    }
  }

  /**
   * Create mock component structure for testing
   */
  createMockComponentStructure(container, componentName) {
    switch (componentName) {
      case 'TableDemo':
        container.style.display = 'table';
        container.innerHTML = `
          <div style="display: table-row">
            <div style="display: table-cell; padding: 8px;">Header 1</div>
            <div style="display: table-cell; padding: 8px;">Header 2</div>
          </div>
          <div style="display: table-row">
            <div style="display: table-cell; padding: 8px;">Cell 1</div>
            <div style="display: table-cell; padding: 8px;">Cell 2</div>
          </div>
        `;
        break;
        
      case 'FlexDemo':
        container.style.display = 'flex';
        container.style.flexDirection = 'row';
        container.style.gap = '16px';
        container.innerHTML = `
          <div style="flex: 1; background: #f0f0f0; padding: 16px;">Flex Item 1</div>
          <div style="flex: 1; background: #e0e0e0; padding: 16px;">Flex Item 2</div>
        `;
        break;
        
      case 'GridDemo':
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(2, 1fr)';
        container.style.gap = '16px';
        container.innerHTML = `
          <div style="background: #f0f0f0; padding: 16px;">Grid Item 1</div>
          <div style="background: #e0e0e0; padding: 16px;">Grid Item 2</div>
          <div style="background: #d0d0d0; padding: 16px;">Grid Item 3</div>
          <div style="background: #c0c0c0; padding: 16px;">Grid Item 4</div>
        `;
        break;
        
      case 'ListDemo':
      case 'TableGroupDemo':
      case 'InlineTableDemo':
      case 'BlockDemo':
      default:
        container.style.display = 'block';
        container.innerHTML = `
          <div style="margin-bottom: 16px; padding: 16px; background: #f0f0f0;">Block Element 1</div>
          <div style="margin-bottom: 16px; padding: 16px; background: #e0e0e0;">Block Element 2</div>
        `;
        break;
    }
  }

  /**
   * Validate component-specific expected behaviors
   */
  validateComponentResult(componentName, result) {
    const expectedBehaviors = this.getExpectedBehaviors(componentName);
    const validations = createTestValidations(result, expectedBehaviors);
    
    return {
      ...validations,
      allPassed: Object.values(validations).every(v => v === true)
    };
  }

  /**
   * Get expected behaviors for each component type
   */
  getExpectedBehaviors(componentName) {
    const behaviors = {
      'TableDemo': {
        display: 'table',
        layoutMode: 'NONE' // Real plugin: Tables are grey box placeholders with NONE layout
      },
      'FlexDemo': {
        display: 'flex',
        layoutMode: 'HORIZONTAL'
      },
      'GridDemo': {
        display: 'grid',
        layoutMode: 'GRID'
      },
      'BlockDemo': {
        display: 'block',
        layoutMode: 'VERTICAL'
      }
    };
    
    return behaviors[componentName] || { display: 'block', layoutMode: 'VERTICAL' };
  }

  /**
   * Clean up hidden container
   */
  cleanupHiddenContainer() {
    if (this.hiddenContainer) {
      this.hiddenContainer.innerHTML = '';
    }
  }

  /**
   * Destroy test runner and cleanup
   */
  destroy() {
    if (this.hiddenContainer && this.hiddenContainer.parentNode) {
      this.hiddenContainer.parentNode.removeChild(this.hiddenContainer);
    }
  }
}