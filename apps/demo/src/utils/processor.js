// Plugin Module Integration for E2E Testing
// Imports actual plugin modules and provides pipeline execution

import { installFigmaMocks } from './figma-mocks.js';

// Install Figma mocks for demo environment
installFigmaMocks();

// Mock plugin modules for fallback
const mockPluginModules = {
  preprocessData: (data) => {
    // Mock preprocessing - adds Figma layout properties
    const layoutMode = data.display === 'flex' ? 'HORIZONTAL' : 
                      data.display === 'grid' ? 'GRID' : 'VERTICAL';
    
    console.log('Mock preprocessing:', {
      display: data.display,
      layoutMode: layoutMode
    });
    
    return {
      ...data,
      figmaLayoutMode: layoutMode,
      figmaLayoutSizing: 'HUG',
      fallbackBehavior: data.display === 'table' ? 'grey-box-placeholder' : undefined
    };
  },
  processData: async (data, dryRun = false) => {
    // Mock processing - returns simplified results
    const preprocessed = mockPluginModules.preprocessData(data);
    
    console.log('Mock processing result:', {
      preprocessed: preprocessed,
      layoutMode: preprocessed.figmaLayoutMode
    });
    
    return {
      success: true,
      nodesCreated: 1,
      errorCount: 0,
      processingTime: 50,
      mockNodes: {
        id: 'mock-node',
        type: 'FRAME',
        name: 'Mock Node',
        layoutMode: preprocessed.figmaLayoutMode,
        display: preprocessed.display
      },
      preprocessed
    };
  },
  isReal: false
};

async function loadPluginModules() {
  try {
    // Attempt to import real plugin modules from workspace packages
    console.log('Attempting to load real plugin modules...');
    
    const { preprocessData } = await import('@rosetta/preprocessor');
    
    console.log('✅ Real plugin modules loaded successfully');
    
    // Note: processData requires Figma API, so we use mock for demo
    return {
      preprocessData,
      processData: mockPluginModules.processData,
      isReal: true
    };
    
  } catch (error) {
    console.warn('⚠️ Real plugin unavailable, using mock:', error.message);
    return mockPluginModules;
  }
}

/**
 * Run the full pipeline: HTML → Extract → Preprocess → Process
 * @param htmlElement - DOM element to process
 * @returns Pipeline results with all stages
 */
export async function runFullPipeline(htmlElement) {
  const startTime = performance.now();
  
  try {
    if (!htmlElement) {
      return {
        success: false,
        error: 'Invalid HTML element provided'
      };
    }

    // Step 1: Extract JSON from HTML element
    const extractedJSON = extractDataFromElement(htmlElement);
    if (!extractedJSON) {
      return {
        success: false,
        error: 'Failed to extract JSON from HTML element'
      };
    }

    // Step 2: Load plugin modules (real or mock)
    const modules = await loadPluginModules();
    if (!modules.preprocessData) {
      return {
        success: false,
        error: 'Plugin modules unavailable',
        isRealPlugin: false
      };
    }

    // Step 3: Run preprocessing
    const preprocessed = modules.preprocessData(extractedJSON);

    // Step 4: Run processing in dry-run mode
    const processed = await modules.processData(extractedJSON, true);
    
    const endTime = performance.now();
    const totalTime = endTime - startTime;

    return {
      success: true,
      isRealPlugin: modules.isReal,
      extractedJSON,
      preprocessed,
      processed: processed.preprocessed || preprocessed,
      nodes: processed.mockNodes ? [processed.mockNodes] : [],
      processingTime: totalTime,
      pluginProcessingTime: processed.processingTime
    };

  } catch (error) {
    return {
      success: false,
      error: error.message || 'Pipeline execution failed',
      isRealPlugin: false
    };
  }
}

/**
 * Extract data from HTML element using comprehensive extractor
 */
function extractDataFromElement(element) {
  try {
    // Use the comprehensive extractor loaded via script tag
    if (typeof window.extractStyles === 'function') {
      console.log('Using comprehensive extractor for element:', element.tagName);
      return window.extractStyles(element);
    } else {
      console.warn('Comprehensive extractor not available, falling back to minimal extraction');
      // Fallback to minimal extraction if comprehensive extractor not loaded
      const computedStyle = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      
      return {
        tagName: element.tagName.toLowerCase(),
        textContent: element.textContent?.trim() || '',
        display: computedStyle.display,
        width: rect.width,
        height: rect.height,
        backgroundColor: computedStyle.backgroundColor,
        color: computedStyle.color,
        fontSize: computedStyle.fontSize,
        fontFamily: computedStyle.fontFamily,
        children: Array.from(element.children).map(child => 
          extractDataFromElement(child)
        ).filter(Boolean)
      };
    }
  } catch (error) {
    console.warn('Element extraction failed:', error);
    return null;
  }
}

// Export individual functions for testing
export { loadPluginModules, extractDataFromElement };

// Alias for ButtonShowcase compatibility
export const extractElementData = extractDataFromElement;