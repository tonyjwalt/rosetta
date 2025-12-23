/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { createFrame, applyAutoLayout, addTextNode } from './node-factory';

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
  // Create main container frame on the Figma page
  const mainFrame = figma.createFrame();
  mainFrame.name = "Imported Component";
  mainFrame.resize(rootData.width || 400, rootData.height || 300);
  figma.currentPage.appendChild(mainFrame);
  
  // Process all top-level children
  await processChildren(mainFrame, rootData);
  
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
  // Create and configure the frame through a functional pipeline
  let newNode = await createFrame(data);
  newNode = applyAutoLayout(newNode, data);
  newNode = await addTextNode(newNode, data);
  
  // Add this node to its parent
  parentNode.appendChild(newNode);

  // Recursively process child nodes
  await processChildren(newNode, data);
  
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