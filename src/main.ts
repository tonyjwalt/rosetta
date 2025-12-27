/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { createFrame, applyLayout, addTextNode, applyExternalLayout, createImageNode, createSVGNode, createButtonNode, createHeadingNode, createParagraphNode, createContainerNode } from './node-factory';
import { preprocessData } from './preprocessor';
import { postProcessLayout } from './post-processor';
import { toNumber } from './utils';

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
  const normalizedData = preprocessData(rootData);
  // Create main container frame on the Figma page
  const mainFrame = figma.createFrame();
  mainFrame.name = "Imported Component";
  mainFrame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
  figma.currentPage.appendChild(mainFrame);
  
  // Process all top-level children
  await processChildren(mainFrame, normalizedData);
  
  // Post-process to fix layout issues
  postProcessLayout(mainFrame, normalizedData);
  
  // Focus on the created component and close plugin
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode | RectangleNode> - The created Figma node
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode | RectangleNode> {
  let newNode: FrameNode | RectangleNode;
  
  // Handle different node types
  if (data.type === 'IMAGE_RECTANGLE') {
    newNode = await createImageNode(data);
    // Add to parent
    parentNode.appendChild(newNode);
    // Position the image node
    newNode.x = toNumber(data.x) || 0;
    newNode.y = toNumber(data.y) || 0;
    return newNode;
  } else if (data.type === 'SVG_ELEMENT') {
    newNode = await createSVGNode(data);
  } else {
    // Route based on HTML tag for semantic handling
    if (data.type === 'BUTTON') {
      newNode = await createButtonNode(data);
    } else if (data.type && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].indexOf(data.type) !== -1) {
      newNode = await createHeadingNode(data);
    } else if (data.type === 'P') {
      newNode = await createParagraphNode(data);
    } else {
      // Default container (DIV or other elements)
      newNode = await createContainerNode(data);
    }
  }
  
  // 2. Set internal styles (color, border, radius, effects) - already done in createFrame
  
  // 3. Configure container rules (auto layout direction, padding, spacing)
  newNode = applyLayout(newNode as FrameNode, data);
  newNode = await addTextNode(newNode as FrameNode, data);
  
  // 4. Set external layout (fill, fixed, hug) AFTER adding to parent
  // Add to parent after setting layout properties
  parentNode.appendChild(newNode);

  newNode = applyExternalLayout(newNode as FrameNode, data);
  
  
  // 5. Process children (only for frame nodes)
  if (newNode.type === 'FRAME') {
    await processChildren(newNode as FrameNode, data);
  }
  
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
    
    // Only position frame nodes (rectangles handle their own positioning)
    if (childNode.type === 'FRAME') {
      childNode.x = toNumber(child.x) - toNumber(parentData.x) + toNumber(padding.left);
      childNode.y = toNumber(child.y) - toNumber(parentData.y) + toNumber(padding.top);
    }
  }
}