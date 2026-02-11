/// <reference types="@figma/plugin-typings" />

import type { UIMessage, ProcessingResult, ExtractionMode } from '@rosetta/types';
import { processData } from './core-processor';
import { processReactData } from './react-processor';
import { errorReporter } from '@rosetta/preprocessor';

// Embedded extractor scripts (replaced at build time)
const EXTRACTOR_CODE = `// Placeholder - will be replaced by esbuild plugin`;
const EXTRACTOR_REACT_CODE = `// Placeholder - will be replaced by esbuild plugin`;

let currentMode: ExtractionMode = 'html';

/**
 * Shows UI and handles user input for JSON data
 */
export function initializeUI(): void {
  figma.showUI(__html__, { width: 400, height: 450 });

  figma.ui.onmessage = async (msg: UIMessage) => {
    if (msg.type === 'set-mode') {
      currentMode = msg.mode || 'html';
      return;
    }

    if (msg.type === 'draw-json') {
      const mode = msg.mode || currentMode;
      try {
        const rootData = JSON.parse(msg.jsonStr!);
        const result = mode === 'jsx' && rootData.reactComponent
          ? await processReactData(rootData)
          : await processData(rootData);
        figma.ui.postMessage({ type: 'processing-complete', result });
        setTimeout(() => figma.closePlugin(), 3000);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown parsing error';
        errorReporter.reportError('validation', `JSON parsing failed: ${message}`);
        const result: ProcessingResult = { success: false, nodesCreated: 0, errorCount: 1 };
        figma.ui.postMessage({ type: 'processing-complete', result });
      }
    } else if (msg.type === 'show-extractor') {
      const mode = msg.mode || currentMode;
      const code = mode === 'jsx' ? EXTRACTOR_REACT_CODE : EXTRACTOR_CODE;
      figma.ui.postMessage({ type: 'extractor-code', code });
    }
  };
}
