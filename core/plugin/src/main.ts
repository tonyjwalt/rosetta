/// <reference types="@figma/plugin-typings" />

import type { NodeData } from '@rosetta/types';
import { processData } from './core-processor';
import { initializeUI } from './ui-controller';

// Debug mode controlled by build-time replacement
// @ts-ignore - process.env is replaced by esbuild at build time
const DEBUG = process.env.NODE_ENV === 'development';
const debugData: NodeData = {};

// Plugin Entry Point
if (DEBUG) {
  processData(debugData).then(result => {
    console.log('Debug processing result:', result);
    figma.closePlugin();
  });
} else {
  initializeUI();
}
