/// <reference types="@figma/plugin-typings" />

import { UIMessage, ProcessingResult } from './types';
import { processData } from './core-processor';
import { errorReporter } from './error-handler';

// Embedded extractor.js content (replaced at build time)
const EXTRACTOR_CODE = `// Placeholder - will be replaced by Rollup plugin`;

/**
 * Shows UI and handles user input for JSON data
 */
export function initializeUI() {
  figma.showUI(__html__, { width: 400, height: 400 });

  // Handle messages from the UI
  figma.ui.onmessage = async (msg: UIMessage) => {
    if (msg.type === 'draw-json') {
      try {
        const rootData = JSON.parse(msg.jsonStr!);
        const result = await processData(rootData);
        
        // Send results back to UI for display
        figma.ui.postMessage({ type: 'processing-complete', result });
        
        // Close plugin after showing results
        setTimeout(() => figma.closePlugin(), 3000);
        
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown parsing error';
        errorReporter.reportError('validation', `JSON parsing failed: ${message}`);
        
        const result: ProcessingResult = {
          success: false,
          nodesCreated: 0,
          errorCount: 1
        };
        
        figma.ui.postMessage({ type: 'processing-complete', result });
      }
    } else if (msg.type === 'show-extractor') {
      // Send extractor code to UI for display
      figma.ui.postMessage({ type: 'extractor-code', code: EXTRACTOR_CODE });
    }
  };
}