/// <reference types="@figma/plugin-typings" />

/**
 * Core Processor - Main Processing Pipeline
 * 
 * DESIGN PRINCIPLE: This module orchestrates the complete transformation from
 * JSON data to Figma nodes. It coordinates preprocessing, node creation, and
 * post-processing while maintaining error resilience and performance tracking.
 * 
 * This module is responsible for:
 * - Orchestrating the complete processing pipeline
 * - Creating the main container frame with proper layout
 * - Recursively processing node trees with error handling
 * - Collecting processing statistics and error reports
 * - Ensuring graceful degradation on failures
 */

import { NodeData, ProcessingResult } from './types';
import { createFrame, applyLayout, addTextNode, applyExternalLayout, createImageNode, createSVGNode, createButtonNode, createHeadingNode, createParagraphNode, createContainerNode } from './node-factory';
import { preprocessData } from './preprocessor/index';
import { PostProcessingQueue } from './commands/index';
import { PositioningCommand } from './commands/positioning-command';
import { GridRowSizingCommand } from './commands/grid-row-sizing-command';
import { FlexSizingCommand } from './commands/flex-sizing-command';
import { SizingConstraintsCommand } from './commands/sizing-constraints-command';
import { toNumber, clearDebugTargets } from './utils';
import { errorReporter, safeExecute } from './error-handler';

// === MAIN FUNCTION ===

// Global command queue for post-processing operations
const commandQueue = new PostProcessingQueue();

/**
 * Main processing pipeline - transforms JSON data into Figma components
 * @param rootData - The root node data from JSON
 * @param dryRun - If true, returns mock nodes without Figma API calls
 * @returns ProcessingResult with statistics and error info
 */
export async function processData(rootData: NodeData, dryRun = false): Promise<ProcessingResult> {
  const startTime = Date.now();
  
  // Clear any previous debug targets
  clearDebugTargets();
  
  // Clear command queue from previous runs
  commandQueue.clear();
  
  if (dryRun) {
    return processDryRun(rootData, startTime);
  }
  
  const { normalizedData, mainFrame } = await initializeProcessing(rootData);
  if (!mainFrame) {
    return buildProcessingResult(false, startTime);
  }
  
  await executeNodeCreation(mainFrame, normalizedData);
  return await finalizeProcessing(mainFrame, normalizedData, startTime);
}

/**
 * Get the global command queue for adding commands during node creation
 */
export function getCommandQueue(): PostProcessingQueue {
  return commandQueue;
}

// === LEVEL 1: PIPELINE ORCHESTRATION ===

async function initializeProcessing(rootData: NodeData): Promise<{ normalizedData: NodeData; mainFrame: FrameNode | null }> {
  errorReporter.reset();
  const normalizedData = preprocessData(rootData);
  const mainFrame = await createMainContainer(normalizedData);
  
  return { normalizedData, mainFrame };
}

async function executeNodeCreation(mainFrame: FrameNode, normalizedData: NodeData): Promise<void> {
  await processChildren(mainFrame, normalizedData);
}

async function finalizeProcessing(mainFrame: FrameNode, normalizedData: NodeData, startTime: number): Promise<ProcessingResult> {
  // Execute all post-processing commands
  await safeExecute(
    () => commandQueue.executeAll(),
    'layout',
    'Executing post-processing commands'
  );
  
  // Optional UI convenience - scroll to view the created frame (only in Figma UI)
  if (figma.viewport?.scrollAndZoomIntoView) {
    figma.viewport.scrollAndZoomIntoView([mainFrame]);
  }
  
  return buildProcessingResult(true, startTime);
}

// === LEVEL 2: NODE PROCESSING IMPLEMENTATION ===

async function createMainContainer(normalizedData: NodeData): Promise<FrameNode | null> {
  const mainFrame = await safeExecute(
    () => {
      const frame = figma.createFrame();
      frame.name = "Imported Component";
      frame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
      
      frame.layoutMode = 'VERTICAL';
      frame.primaryAxisSizingMode = 'AUTO';
      frame.counterAxisSizingMode = 'FIXED';
      
      figma.currentPage.appendChild(frame);
      return frame;
    },
    'figma-api',
    'Creating main container frame'
  );
  
  if (mainFrame) {
    errorReporter.incrementNodesCreated();
  }
  
  return mainFrame;
}

async function drawNode(data: NodeData, parentNode: FrameNode | PageNode, parentData?: NodeData): Promise<FrameNode | RectangleNode | null> {
  const nodeContext = `${data.type || 'Unknown'} "${data.name || data.text || 'Unnamed'}"`;
  
  const newNode = await safeExecute(async () => {
    const node = await createNodeByType(data);
    
    // Only apply layout functions to FrameNode, not RectangleNode
    if (node.type === 'FRAME') {
      const styledNode = applyLayout(node as FrameNode, data);
      const nodeWithText = await addTextNode(styledNode as FrameNode, data);
      
      parentNode.appendChild(nodeWithText);
      const finalNode = applyExternalLayout(nodeWithText as FrameNode, data);
      
      return finalNode;
    } else {
      parentNode.appendChild(node);
      return node;
    }
  }, 'figma-api', `Creating node: ${nodeContext}`);
  
  if (!newNode) {
    errorReporter.reportSkip('figma-api', `Failed to create node: ${nodeContext}`);
    return null;
  }
  
  errorReporter.incrementNodesCreated();
  
  // Queue sizing constraints command only if there's a potential deadlock scenario
  if (newNode.type === 'FRAME' && parentData && needsSizingConstraintsValidation(data, parentData)) {
    commandQueue.enqueue(new SizingConstraintsCommand(newNode as FrameNode, data, parentData));
  }
  
  // Queue positioning command if node needs absolute positioning
  if (newNode.type === 'FRAME' && data.isPositioned && data.positioningContext === 'absolute') {
    commandQueue.enqueue(new PositioningCommand(newNode as FrameNode, data));
  }
  
  // Queue grid row sizing command if node is a grid with auto-fit
  if (newNode.type === 'FRAME' && data.figmaGridAutoFit && data.children) {
    commandQueue.enqueue(new GridRowSizingCommand(newNode as FrameNode, data));
  }
  
  // Queue flex sizing command if node is a flex or grid container
  if (newNode.type === 'FRAME' && 
      ((data.display === 'flex' && (data.widthCSS === 'auto' || !data.widthCSS)) || data.display === 'grid')) {
    commandQueue.enqueue(new FlexSizingCommand(newNode as FrameNode, data));
  }
  
  if (newNode.type === 'FRAME') {
    await processChildren(newNode as FrameNode, data);
  }
  
  return newNode;
}

async function processChildren(parentNode: FrameNode, parentData: NodeData): Promise<void> {
  if (!parentData.children) return;
  
  for (const child of parentData.children) {
    await drawNode(child, parentNode, parentData);
  }
}

// === HELPER FUNCTIONS ===

function processDryRun(rootData: NodeData, startTime: number): ProcessingResult {
  const normalizedData = preprocessData(rootData);
  const mockNodes = createMockNodeTree(normalizedData);
  
  return {
    success: true,
    nodesCreated: countMockNodes(mockNodes),
    errorCount: 0,
    processingTime: Date.now() - startTime,
    mockNodes,
    preprocessed: normalizedData
  };
}

function createMockNodeTree(data: NodeData): any {
  const mockNode = {
    id: `mock-${Date.now()}-${Math.random()}`,
    type: data.tagName || 'FRAME',
    name: data.textContent?.slice(0, 20) || 'Mock Node',
    layoutMode: data.figmaLayoutMode,
    layoutSizing: data.figmaLayoutSizing,
    display: data.display,
    children: data.children ? data.children.map(createMockNodeTree) : []
  };
  
  return mockNode;
}

function countMockNodes(mockNode: any): number {
  let count = 1;
  if (mockNode.children) {
    count += mockNode.children.reduce((sum: number, child: any) => sum + countMockNodes(child), 0);
  }
  return count;
}

function buildProcessingResult(success: boolean, startTime: number): ProcessingResult {
  return {
    success,
    nodesCreated: errorReporter.getNodesCreated(),
    errorCount: errorReporter.getErrorCount(),
    processingTime: Date.now() - startTime,
    mockNodes: undefined,
    preprocessed: undefined
  };
}

async function createNodeByType(data: NodeData): Promise<FrameNode | RectangleNode> {
  if (data.type === 'IMAGE_RECTANGLE') {
    return await createImageNode(data);
  } else if (data.type === 'SVG_ELEMENT') {
    return await createSVGNode(data);
  } else if (data.type === 'BUTTON') {
    return await createButtonNode(data);
  } else if (data.type && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].indexOf(data.type) !== -1) {
    return await createHeadingNode(data);
  } else if (data.type === 'P') {
    return await createParagraphNode(data);
  } else if (data.type === 'PSEUDO_BEFORE' || data.type === 'PSEUDO_AFTER') {
    return await createContainerNode(data);
  } else {
    return await createContainerNode(data);
  }
}

/**
 * Check if a node needs sizing constraints validation
 * Only queue the command if there's a potential deadlock scenario
 */
function needsSizingConstraintsValidation(nodeData: NodeData, parentData: NodeData): boolean {
  // Don't validate if clipping/scrolling is intentional
  if (nodeData.clipsContent || nodeData.overflow === 'scroll') return false;
  
  // Don't validate if content can wrap
  if (nodeData.flexWrap === 'wrap' || parentData.figmaLayoutWrap === 'WRAP') return false;
  
  // Check for deadlock conditions based on actual layout properties
  const parentIsHugging = (
    (parentData.figmaLayoutMode === 'VERTICAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'GRID' && parentData.figmaPrimaryAxisSizingMode === 'AUTO')
  );
  
  const childIsFilling = (
    (parentData.figmaLayoutMode === 'VERTICAL' && (nodeData.figmaLayoutSizingVertical === 'FILL' || !!(nodeData.figmaLayoutGrow && nodeData.figmaLayoutGrow > 0))) ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && (nodeData.figmaLayoutSizingHorizontal === 'FILL' || !!(nodeData.figmaLayoutGrow && nodeData.figmaLayoutGrow > 0))) ||
    (parentData.figmaLayoutMode === 'GRID' && (nodeData.figmaLayoutSizingVertical === 'FILL' || !!(nodeData.figmaLayoutGrow && nodeData.figmaLayoutGrow > 0)))
  );
  
  return parentIsHugging && childIsFilling;
}