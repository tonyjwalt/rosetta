/// <reference types="@figma/plugin-typings" />

/**
 * Core Processor - Main Processing Pipeline
 * Orchestrates transformation from JSON data to Figma nodes.
 */

import type { NodeData, ProcessingResult } from '@rosetta/types';
import { 
  createFrame, 
  applyLayout, 
  addTextNode, 
  applyExternalLayout, 
  createImageNode, 
  createSVGNode, 
  createButtonNode, 
  createHeadingNode, 
  createParagraphNode, 
  createContainerNode,
  resetVariableBindingStats,
  getVariableBindingSummary
} from '@rosetta/node-factory';
import { preprocessData, errorReporter } from '@rosetta/preprocessor';
import { 
  PostProcessingQueue, 
  PositioningCommand, 
  GridRowSizingCommand, 
  FlexSizingCommand, 
  SizingConstraintsCommand,
  ZIndexOrderingCommand 
} from '@rosetta/commands';
import { toNumber, clearDebugTargets, debugNode, safeExecute } from '@rosetta/utils';

const commandQueue = new PostProcessingQueue();

export async function processData(rootData: NodeData, dryRun = false): Promise<ProcessingResult> {
  const startTime = Date.now();
  clearDebugTargets();
  commandQueue.clear();
  
  if (dryRun) {
    return processDryRun(rootData, startTime);
  }
  
  const { normalizedData, mainFrame } = await initializeProcessing(rootData);
  if (!mainFrame) {
    return buildProcessingResult(false, startTime);
  }
  
  await executeNodeCreation(mainFrame, normalizedData);
  return await finalizeProcessing(mainFrame, startTime);
}

export function getCommandQueue(): PostProcessingQueue {
  return commandQueue;
}

// Pipeline Orchestration

async function initializeProcessing(rootData: NodeData): Promise<{ normalizedData: NodeData; mainFrame: FrameNode | null }> {
  errorReporter.reset();
  resetVariableBindingStats();
  const normalizedData = preprocessData(rootData);
  const mainFrame = await createMainContainer(normalizedData);
  return { normalizedData, mainFrame };
}

async function executeNodeCreation(mainFrame: FrameNode, normalizedData: NodeData): Promise<void> {
  await drawNode(normalizedData, mainFrame);
}

async function finalizeProcessing(mainFrame: FrameNode, startTime: number): Promise<ProcessingResult> {
  await safeExecute(() => commandQueue.executeAll(), 'layout', 'Executing post-processing commands');
  
  if (figma.viewport?.scrollAndZoomIntoView) {
    figma.viewport.scrollAndZoomIntoView([mainFrame]);
  }
  
  return buildProcessingResult(true, startTime, mainFrame.id);
}

// Node Processing

async function createMainContainer(normalizedData: NodeData): Promise<FrameNode | null> {
  const mainFrame = await safeExecute(() => {
    const frame = figma.createFrame();
    frame.name = "Imported Component";
    frame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
    frame.fills = [];
    figma.currentPage.appendChild(frame);
    return frame;
  }, 'figma-api', 'Creating main container frame');
  
  if (mainFrame) errorReporter.incrementNodesCreated();
  return mainFrame;
}

async function drawNode(data: NodeData, parentNode: FrameNode | PageNode, parentData?: NodeData): Promise<FrameNode | RectangleNode | null> {
  const nodeContext = `${data.tag || 'Unknown'} "${data.name || data.text || 'Unnamed'}"`;
  
  if (data.nodeId) {
    debugNode(data.nodeId, 'core-processor-input', {
      width: data.width,
      height: data.height,
      figmaLayoutSizingVertical: data.figmaLayoutSizingVertical,
      figmaLayoutSizingHorizontal: data.figmaLayoutSizingHorizontal
    });
  }
  
  const newNode = await createAndAttachNode(data, parentNode, nodeContext);
  if (!newNode) {
    errorReporter.reportSkip('figma-api', `Failed to create node: ${nodeContext}`);
    return null;
  }
  
  errorReporter.incrementNodesCreated();
  queuePostProcessingCommands(newNode, data, parentData);
  
  if (newNode.type === 'FRAME') {
    await processChildren(newNode as FrameNode, data);
  }
  
  return newNode;
}

async function processChildren(parentNode: FrameNode, parentData: NodeData): Promise<void> {
  if (!parentData.children) return;
  const childEntries: Array<{ figmaNode: SceneNode; nodeData: NodeData }> = [];
  for (const child of parentData.children) {
    const node = await drawNode(child, parentNode, parentData);
    if (node) childEntries.push({ figmaNode: node, nodeData: child });
  }
  if (childEntries.length > 1) {
    const cmd = new ZIndexOrderingCommand(parentNode, childEntries);
    if (cmd.canExecute()) commandQueue.enqueue(cmd);
  }
}

// Node Creation Helpers

async function createAndAttachNode(data: NodeData, parentNode: FrameNode | PageNode, nodeContext: string): Promise<FrameNode | RectangleNode | null> {
  return await safeExecute(async () => {
    const node = await createNodeByType(data);
    
    if (node.type === 'FRAME') {
      const styledNode = applyLayout(node as FrameNode, data);
      const nodeWithText = await addTextNode(styledNode, data);
      parentNode.appendChild(nodeWithText);
      return applyExternalLayout(nodeWithText, data) as FrameNode;
    } else {
      parentNode.appendChild(node);
      return node;
    }
  }, 'figma-api', `Creating node: ${nodeContext}`);
}

async function createNodeByType(data: NodeData): Promise<FrameNode | RectangleNode> {
  if (data.tag === 'IMAGE_RECTANGLE') return await createImageNode(data);
  if (data.tag === 'SVG_ELEMENT') return await createSVGNode(data);
  if (data.tag === 'BUTTON') return await createButtonNode(data);
  if (data.tag && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(data.tag)) return await createHeadingNode(data);
  if (data.tag === 'P') return await createParagraphNode(data);
  return await createContainerNode(data);
}

// Post-Processing Commands

function queuePostProcessingCommands(node: FrameNode | RectangleNode, data: NodeData, parentData?: NodeData): void {
  if (node.type !== 'FRAME') return;
  const frameNode = node as FrameNode;
  
  if (parentData && needsSizingConstraintsValidation(data, parentData)) {
    commandQueue.enqueue(new SizingConstraintsCommand(frameNode, data, parentData));
  }
  if (data.isPositioned && data.positioningContext === 'absolute') {
    commandQueue.enqueue(new PositioningCommand(frameNode, data));
  }
  if (data.figmaGridAutoFit && data.children) {
    commandQueue.enqueue(new GridRowSizingCommand(frameNode, data));
  }
  if ((data.display === 'flex' && (data.widthCSS === 'auto' || !data.widthCSS)) || data.display === 'grid') {
    commandQueue.enqueue(new FlexSizingCommand(frameNode, data));
  }
}

function needsSizingConstraintsValidation(nodeData: NodeData, parentData: NodeData): boolean {
  if (nodeData.clipsContent || nodeData.overflow === 'scroll') return false;
  if (nodeData.flexWrap === 'wrap' || parentData.figmaLayoutWrap === 'WRAP') return false;
  
  const parentIsHugging = (
    (parentData.figmaLayoutMode === 'VERTICAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parentData.figmaLayoutMode === 'GRID' && parentData.figmaPrimaryAxisSizingMode === 'AUTO')
  );
  
  const hasFlexGrow = !!(nodeData.figmaLayoutGrow && nodeData.figmaLayoutGrow > 0);
  const childIsFilling = (
    (parentData.figmaLayoutMode === 'VERTICAL' && (nodeData.figmaLayoutSizingVertical === 'FILL' || hasFlexGrow)) ||
    (parentData.figmaLayoutMode === 'HORIZONTAL' && (nodeData.figmaLayoutSizingHorizontal === 'FILL' || hasFlexGrow)) ||
    (parentData.figmaLayoutMode === 'GRID' && (nodeData.figmaLayoutSizingVertical === 'FILL' || hasFlexGrow))
  );
  
  return parentIsHugging && childIsFilling;
}

// Dry Run & Helpers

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
  return {
    id: `mock-${Date.now()}-${Math.random()}`,
    tag: data.tag || 'FRAME',
    name: data.text?.slice(0, 20) || data.name || 'Mock Node',
    layoutMode: data.figmaLayoutMode,
    layoutSizingVertical: data.figmaLayoutSizingVertical,
    layoutSizingHorizontal: data.figmaLayoutSizingHorizontal,
    display: data.display,
    figmaGridAutoFit: data.figmaGridAutoFit,
    children: data.children ? data.children.map(createMockNodeTree) : []
  };
}

function countMockNodes(mockNode: any): number {
  let count = 1;
  if (mockNode.children) {
    count += mockNode.children.reduce((sum: number, child: any) => sum + countMockNodes(child), 0);
  }
  return count;
}

function buildProcessingResult(success: boolean, startTime: number, nodeId?: string): ProcessingResult {
  return {
    success,
    nodesCreated: errorReporter.getNodesCreated(),
    errorCount: errorReporter.getErrorCount(),
    processingTime: Date.now() - startTime,
    nodeId,
    variablesSummary: getVariableBindingSummary(),
    mockNodes: undefined,
    preprocessed: undefined
  };
}
