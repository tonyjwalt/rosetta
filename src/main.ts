/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { createFrame, applyAutoLayout, createTextNode } from './node-factory';

// Debug mode - set to true to use sample data, false to show UI
const DEBUG = true;

// @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build
const debugData: NodeData = {};

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode> - The created Figma frame
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  // Create the base frame with styling (background, size, etc.)
  const newNode = await createFrame(data);
  
  // Apply auto layout and padding if specified
  applyAutoLayout(newNode, data);
  
  // Add text content if this node has text
  if (data.text) {
    const textNode = await createTextNode(data);
    newNode.appendChild(textNode);
  }
  
  // Add this node to its parent
  parentNode.appendChild(newNode);

  // Recursively process child nodes
  if (data.children) {
    for (const child of data.children) {
        // Calculate child position relative to parent, accounting for padding
        const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (data.x || 0) + padding.left;
        const relativeY = (child.y || 0) - (data.y || 0) + padding.top;
        
        // Create child node and position it
        const childNode = await drawNode(child, newNode);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
  }
  
  return newNode;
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
  if (rootData.children) {
    for (const child of rootData.children) {
        // Calculate position relative to root, accounting for root padding
        const rootPadding = rootData.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (rootData.x || 0) + rootPadding.left;
        const relativeY = (child.y || 0) - (rootData.y || 0) + rootPadding.top;
        
        // Create and position child node
        const childNode = await drawNode(child, mainFrame);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
  }
  
  // Focus on the created component and close plugin
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

// ============================================================================
// PLUGIN ENTRY POINT
// ============================================================================

if (DEBUG) {
  // Debug mode: Use injected sample data
  processData(debugData);
} else {
  // Production mode: Show UI for manual JSON input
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