/// <reference types="@figma/plugin-typings" />

import { NodeData, ProcessingResult } from './types';
import { createFrame, applyLayout, addTextNode, applyExternalLayout, createImageNode, createSVGNode, createButtonNode, createHeadingNode, createParagraphNode, createContainerNode } from './node-factory';
import { preprocessData } from './preprocessor/index';
import { postProcessLayout } from './post-processor';
import { toNumber } from './utils';
import { errorReporter, safeExecute } from './error-handler';

/**
 * Main function to process the root JSON data and create Figma components
 * @param rootData - The root node data from JSON
 * @returns ProcessingResult with statistics and error info
 */
export async function processData(rootData: NodeData): Promise<ProcessingResult> {
  const startTime = Date.now();
  errorReporter.reset();
  
  try {
    // Normalize the data before processing
    const normalizedData = preprocessData(rootData);
    
    // Create main container frame
    const mainFrame = await safeExecute(
      () => {
        const frame = figma.createFrame();
        frame.name = "Imported Component";
        frame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
        
        // Apply root layout rule to container frame
        frame.layoutMode = 'VERTICAL';
        frame.primaryAxisSizingMode = 'AUTO'; // Height hugs to content
        frame.counterAxisSizingMode = 'FIXED'; // Width uses explicit value
        
        // Keep on canvas for now - will optimize later
        figma.currentPage.appendChild(frame);
        
        return frame;
      },
      'figma-api',
      'Creating main container frame'
    );
    
    if (!mainFrame) {
      return {
        success: false,
        nodesCreated: 0,
        errorCount: 1,
        processingTime: Date.now() - startTime
      };
    }
    
    errorReporter.incrementNodesCreated();
    
    // Process all top-level children with error handling
    await processChildren(mainFrame, normalizedData);
    
    // Post-process to fix layout issues
    await safeExecute(
      () => postProcessLayout(mainFrame, normalizedData),
      'layout',
      'Post-processing layout'
    );
    
    // Focus on created component
    figma.viewport.scrollAndZoomIntoView([mainFrame]);
    
    return {
      success: true,
      nodesCreated: errorReporter.getNodesCreated(),
      errorCount: errorReporter.getErrorCount(),
      processingTime: Date.now() - startTime
    };
    
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    errorReporter.reportError('figma-api', `Processing failed: ${message}`);
    
    return {
      success: false,
      nodesCreated: errorReporter.getNodesCreated(),
      errorCount: errorReporter.getErrorCount(),
      processingTime: Date.now() - startTime
    };
  }
}

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode | RectangleNode> - The created Figma node
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode | RectangleNode | null> {
  const nodeContext = `${data.type || 'Unknown'} "${data.name || data.text || 'Unnamed'}"`;
  
  const newNode = await safeExecute(async () => {
    let node: FrameNode | RectangleNode;
    
    // Handle different node types
    if (data.type === 'IMAGE_RECTANGLE') {
      node = await createImageNode(data);
      parentNode.appendChild(node);
      return node;
    } else if (data.type === 'SVG_ELEMENT') {
      node = await createSVGNode(data);
    } else {
      // Route based on HTML tag for semantic handling
      if (data.type === 'BUTTON') {
        node = await createButtonNode(data);
      } else if (data.type && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].indexOf(data.type) !== -1) {
        node = await createHeadingNode(data);
      } else if (data.type === 'P') {
        node = await createParagraphNode(data);
      } else {
        // Default container (DIV or other elements)
        node = await createContainerNode(data);
      }
    }
    
    // Apply layout and styling
    node = applyLayout(node as FrameNode, data);
    node = await addTextNode(node as FrameNode, data);
    
    // Add to parent and apply external layout
    parentNode.appendChild(node);
    node = applyExternalLayout(node as FrameNode, data);
    
    return node;
  }, 'figma-api', `Creating node: ${nodeContext}`);
  
  if (!newNode) {
    errorReporter.reportSkip('figma-api', `Failed to create node: ${nodeContext}`);
    return null;
  }
  
  errorReporter.incrementNodesCreated();
  
  // Process children (only for frame nodes)
  if (newNode.type === 'FRAME') {
    await processChildren(newNode as FrameNode, data);
  }
  
  return newNode;
}

/**
 * Processes child nodes with error handling - continues on failures
 */
async function processChildren(parentNode: FrameNode, parentData: NodeData) {
  if (!parentData.children) return;
  
  for (const child of parentData.children) {
    await drawNode(child, parentNode);
    // Continue processing even if individual child fails
  }
}