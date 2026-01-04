// Plugin Module Integration for E2E Testing
// Imports actual plugin modules and provides pipeline execution

// Plugin Module Integration for E2E Testing
// Mock implementation for demonstration (build system integration pending)

// Mock plugin modules for demonstration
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
  }
};

async function loadPluginModules() {
  // TODO: Implement actual plugin module imports when build system is configured
  // For now, return mock modules to demonstrate E2E testing concept
  return mockPluginModules;
}

/**
 * Run the full pipeline: HTML → Extract → Preprocess → Process
 * @param htmlElement - DOM element to process
 * @returns Pipeline results with all stages
 */
export async function runFullPipeline(htmlElement) {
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

    // Step 2: Load plugin modules
    const modules = await loadPluginModules();
    if (!modules.preprocessData) {
      return modules; // Return error state
    }

    // Step 3: Run preprocessing
    const preprocessed = modules.preprocessData(extractedJSON);

    // Step 4: Run processing in dry-run mode
    const processed = await modules.processData(extractedJSON, true);

    return {
      success: true,
      extractedJSON,
      preprocessed,
      processed: processed.preprocessed,
      nodes: processed.mockNodes ? [processed.mockNodes] : [],
      processingTime: processed.processingTime
    };

  } catch (error) {
    return {
      success: false,
      error: error.message || 'Pipeline execution failed'
    };
  }
}

/**
 * Extract data from HTML element using extractor logic
 */
function extractDataFromElement(element) {
  try {
    // Get computed styles from the actual element
    const computedStyle = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    
    // Extract display property correctly
    const display = computedStyle.display;
    
    console.log('Extracting element:', {
      tagName: element.tagName,
      computedDisplay: display,
      inlineStyle: element.style.display
    });
    
    return {
      tagName: element.tagName.toLowerCase(),
      textContent: element.textContent?.trim() || '',
      display: display, // Use computed style display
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
  } catch (error) {
    console.warn('Element extraction failed:', error);
    return null;
  }
}

// Export individual functions for testing
export { loadPluginModules, extractDataFromElement };