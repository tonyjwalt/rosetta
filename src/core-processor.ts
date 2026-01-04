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
  
  // DEBUG: Log initial data structure
  console.log('🔍 [DEBUG] Processing started with root data:', {
    nodeId: rootData.nodeId,
    type: rootData.type,
    display: rootData.display,
    childrenCount: rootData.children?.length || 0,
    coordinates: { x: rootData.x, y: rootData.y },
    dimensions: { width: rootData.width, height: rootData.height }
  });
  
  // Clear any previous debug targets
  clearDebugTargets();
  
  // Clear command queue from previous runs
  commandQueue.clear();
  
  if (dryRun) {
    return processDryRun(rootData, startTime);
  }
  
  const { normalizedData, mainFrame } = await initializeProcessing(rootData);
  if (!mainFrame) {
    console.error('❌ [DEBUG] Failed to create main frame');
    return buildProcessingResult(false, startTime);
  }
  
  console.log('✅ [DEBUG] Main frame created successfully:', {
    frameId: mainFrame.id,
    frameName: mainFrame.name,
    frameSize: { width: mainFrame.width, height: mainFrame.height }
  });
  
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
  console.log('🔄 [DEBUG] Starting preprocessing...');
  errorReporter.reset();
  const normalizedData = preprocessData(rootData);
  
  console.log('✅ [DEBUG] Preprocessing completed:', {
    originalNodeId: rootData.nodeId,
    normalizedNodeId: normalizedData.nodeId,
    childrenCount: normalizedData.children?.length || 0,
    figmaLayoutMode: normalizedData.figmaLayoutMode,
    figmaLayoutSizing: {
      horizontal: normalizedData.figmaLayoutSizingHorizontal,
      vertical: normalizedData.figmaLayoutSizingVertical
    }
  });
  
  console.log('🏠 [DEBUG] Creating main container...');
  const mainFrame = await createMainContainer(normalizedData);
  
  return { normalizedData, mainFrame };
}

async function executeNodeCreation(mainFrame: FrameNode, normalizedData: NodeData): Promise<void> {
  console.log('🎨 [DEBUG] Starting node creation for children:', normalizedData.children?.length || 0);
  await processChildren(mainFrame, normalizedData);
  console.log('✅ [DEBUG] Node creation completed');
}

async function finalizeProcessing(mainFrame: FrameNode, normalizedData: NodeData, startTime: number): Promise<ProcessingResult> {
  console.log('🔄 [DEBUG] Starting post-processing commands...');
  
  // Execute all post-processing commands
  await safeExecute(
    () => {
      console.log(`📝 [DEBUG] Executing ${commandQueue.size()} queued commands`);
      return commandQueue.executeAll();
    },
    'layout',
    'Executing post-processing commands'
  );
  
  console.log('✅ [DEBUG] Post-processing completed');
  
  // Optional UI convenience - scroll to view the created frame (only in Figma UI)
  if (figma.viewport?.scrollAndZoomIntoView) {
    figma.viewport.scrollAndZoomIntoView([mainFrame]);
  }
  
  const result = buildProcessingResult(true, startTime);
  console.log('🎉 [DEBUG] Processing completed successfully:', {
    nodesCreated: result.nodesCreated,
    errorCount: result.errorCount,
    processingTime: result.processingTime
  });
  
  return result;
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
  
  console.log(`🔨 [DEBUG] Creating node: ${data.type || 'Unknown'} "${data.name || data.text || 'Unnamed'}" {nodeId: "${data.nodeId}", type: "${data.type}", display: '${data.display}', x: ${data.x}, y: ${data.y}, width: ${data.width}, height: ${data.height}}`);
  
  const newNode = await createAndAttachNode(data, parentNode, nodeContext);
  if (!newNode) {
    console.error(`❌ [DEBUG] Failed to create node: ${nodeContext}`);
    errorReporter.reportSkip('figma-api', `Failed to create node: ${nodeContext}`);
    return null;
  }
  
  console.log(`✅ [DEBUG] Node created successfully: ${nodeContext}`, {
    figmaNodeId: newNode.id,
    figmaNodeType: newNode.type
  });
  
  errorReporter.incrementNodesCreated();
  
  queuePostProcessingCommands(newNode, data, parentData);
  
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

// === LEVEL 3: NODE CREATION HELPERS ===

async function createAndAttachNode(data: NodeData, parentNode: FrameNode | PageNode, nodeContext: string): Promise<FrameNode | RectangleNode | null> {
  return await safeExecute(async () => {
    const node = await createNodeByType(data);
    
    if (node.type === 'FRAME') {
      return createAndAttachFrameNode(node as FrameNode, data, parentNode);
    } else {
      parentNode.appendChild(node);
      return node;
    }
  }, 'figma-api', `Creating node: ${nodeContext}`);
}

async function createAndAttachFrameNode(node: FrameNode, data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  const styledNode = applyLayout(node, data);
  const nodeWithText = await addTextNode(styledNode, data);
  
  parentNode.appendChild(nodeWithText);
  const finalNode = applyExternalLayout(nodeWithText, data);
  
  // Since we know this is a FrameNode, we can safely cast
  return finalNode as FrameNode;
}

function queuePostProcessingCommands(node: FrameNode | RectangleNode, data: NodeData, parentData?: NodeData): void {
  if (node.type !== 'FRAME') return;
  
  const frameNode = node as FrameNode;
  
  queueSizingConstraintsCommand(frameNode, data, parentData);
  queuePositioningCommand(frameNode, data);
  queueGridRowSizingCommand(frameNode, data);
  queueFlexSizingCommand(frameNode, data);
}

function queueSizingConstraintsCommand(node: FrameNode, data: NodeData, parentData?: NodeData): void {
  if (parentData && needsSizingConstraintsValidation(data, parentData)) {
    commandQueue.enqueue(new SizingConstraintsCommand(node, data, parentData));
  }
}

function queuePositioningCommand(node: FrameNode, data: NodeData): void {
  if (data.isPositioned && data.positioningContext === 'absolute') {
    commandQueue.enqueue(new PositioningCommand(node, data));
  }
}

function queueGridRowSizingCommand(node: FrameNode, data: NodeData): void {
  if (data.figmaGridAutoFit && data.children) {
    commandQueue.enqueue(new GridRowSizingCommand(node, data));
  }
}

function queueFlexSizingCommand(node: FrameNode, data: NodeData): void {
  if (shouldQueueFlexSizing(data)) {
    commandQueue.enqueue(new FlexSizingCommand(node, data));
  }
}

function shouldQueueFlexSizing(data: NodeData): boolean {
  return (data.display === 'flex' && (data.widthCSS === 'auto' || !data.widthCSS)) || data.display === 'grid';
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
    type: data.type || 'FRAME',
    name: data.text?.slice(0, 20) || data.name || 'Mock Node',
    layoutMode: data.figmaLayoutMode,
    layoutSizingVertical: data.figmaLayoutSizingVertical,
    layoutSizingHorizontal: data.figmaLayoutSizingHorizontal,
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
  if (hasIntentionalClipping(nodeData)) return false;
  if (canContentWrap(nodeData, parentData)) return false;
  
  return hasDeadlockCondition(nodeData, parentData);
}

function hasIntentionalClipping(nodeData: NodeData): boolean {
  return !!(nodeData.clipsContent || nodeData.overflow === 'scroll');
}

function canContentWrap(nodeData: NodeData, parentData: NodeData): boolean {
  return !!(nodeData.flexWrap === 'wrap' || parentData.figmaLayoutWrap === 'WRAP');
}

function hasDeadlockCondition(nodeData: NodeData, parentData: NodeData): boolean {
  const parentIsHugging = isParentHugging(parentData);
  const childIsFilling = isChildFilling(nodeData, parentData);
  
  return parentIsHugging && childIsFilling;
}

function isParentHugging(parentData: NodeData): boolean {
  return (
    (parentData.figmaLayoutMode === 'VERTICAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'GRID' && parentData.figmaPrimaryAxisSizingMode === 'AUTO')
  );
}

function isChildFilling(nodeData: NodeData, parentData: NodeData): boolean {
  const hasFlexGrow = !!(nodeData.figmaLayoutGrow && nodeData.figmaLayoutGrow > 0);
  
  return (
    (parentData.figmaLayoutMode === 'VERTICAL' && (nodeData.figmaLayoutSizingVertical === 'FILL' || hasFlexGrow)) ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && (nodeData.figmaLayoutSizingHorizontal === 'FILL' || hasFlexGrow)) ||
    (parentData.figmaLayoutMode === 'GRID' && (nodeData.figmaLayoutSizingVertical === 'FILL' || hasFlexGrow))
  );
}