// Test utilities and helpers for E2E testing

export function createMockElement(tagName, styles = {}, content = '') {
  const element = document.createElement(tagName);
  Object.assign(element.style, styles);
  if (content) element.innerHTML = content;
  return element;
}

export function validateProcessingResult(result) {
  return {
    pipelineSuccess: result.success === true,
    hasExtractedJSON: !!result.extractedJSON,
    hasProcessedData: !!result.processedData,
    hasPreprocessed: !!result.preprocessed,
    nodeCount: result.nodes?.length || 0
  };
}

export function createTestValidations(result, expected) {
  console.log('Validation Debug:', {
    result: result,
    expected: expected,
    processedLayoutMode: result.processed?.figmaLayoutMode,
    expectedLayoutMode: expected.layoutMode
  });
  
  return {
    pipelineSuccess: result.success === true,
    cssMapping: result.processed?.display === expected.display,
    layoutMode: result.processed?.figmaLayoutMode === expected.layoutMode,
    nodeCount: result.nodes?.length > 0,
    preprocessingValid: result.preprocessed?.validation?.passed !== false
  };
}