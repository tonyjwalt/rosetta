/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { createFrame, applyLayout, addTextNode, applyExternalLayout } from './node-factory';
import { normalizeData } from './preprocessor';

// ============================================================================
// Debug
// ============================================================================
const DEBUG = true;
// @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build
const debugData: NodeData = {};

// ============================================================================
// PLUGIN ENTRY POINT
// ============================================================================

if (DEBUG) {
  processData(debugData); // use debug data
} else {
  requestData(); // show UI to request data
}

/**
 * Shows UI and handles user input for JSON data
 */
function requestData() {
  figma.showUI(__html__, { width: 400, height: 300 });

  // Handle messages from the UI
  figma.ui.onmessage = async (msg: any) => {
    if (msg.type === 'draw-json') {
      try {
        const rootData = JSON.parse(msg.jsonStr);
        await processData(rootData);
      } catch (error) {
        figma.notify('Invalid JSON data. Please check your input.');
        figma.closePlugin();
      }
    }
  };
}

/**
 * Main function to process the root JSON data and create Figma components
 * @param rootData - The root node data from JSON
 */
async function processData(rootData: NodeData) {
  // Normalize the data before processing
  const normalizedData = normalizeData(rootData);
  // Create main container frame on the Figma page
  const mainFrame = figma.createFrame();
  mainFrame.name = "Imported Component";
  mainFrame.resize(normalizedData.width || 400, normalizedData.height || 300);
  figma.currentPage.appendChild(mainFrame);
  
  // Process all top-level children
  await processChildren(mainFrame, normalizedData);
  
  // Focus on the created component and close plugin
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode> - The created Figma frame
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  // 1. Create the node
  let newNode = await createFrame(data);
  
  // 2. Set internal styles (color, border, radius, effects) - already done in createFrame
  
  // 3. Configure container rules (auto layout direction, padding, spacing)
  newNode = applyLayout(newNode, data);
  newNode = await addTextNode(newNode, data);
  
  // Add to parent before processing children
  parentNode.appendChild(newNode);
  
  // 4. Process children
  await processChildren(newNode, data);
  
  // 5. Set external layout (fill, fixed, hug) and handle absolute positioning
  newNode = applyExternalLayout(newNode, data);
  
  return newNode;
}

/**
 * Processes child nodes and positions them relative to parent
 */
async function processChildren(parentNode: FrameNode, parentData: NodeData) {
  if (!parentData.children) return;
  
  const padding = parentData.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  
  for (const child of parentData.children) {    
    // Create child node and position it
    const childNode = await drawNode(child, parentNode);
    childNode.x = (child.x || 0) - (parentData.x || 0) + padding.left;
    childNode.y = (child.y || 0) - (parentData.y || 0) + padding.top;
  }
}