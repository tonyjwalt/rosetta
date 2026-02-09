/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { processData } from './core-processor';
import { initializeUI } from './ui-controller';

// ============================================================================
// Debug
// ============================================================================
// @ts-ignore - process.env is replaced by Rollup at build time
const DEBUG = process.env.NODE_ENV === 'development';
const debugData: NodeData = {};

// ============================================================================
// PLUGIN ENTRY POINT
// ============================================================================

if (DEBUG) {
  // Debug mode: process data directly
  processData(debugData).then(result => {
    console.log('Debug processing result:', result);
    figma.closePlugin();
  });
} else {
  // Production mode: show UI
  initializeUI();
}