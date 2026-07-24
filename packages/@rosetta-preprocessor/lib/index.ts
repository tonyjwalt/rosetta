/**
 * Preprocessor - Data Transformation Pipeline
 * 
 * DESIGN PRINCIPLE: This module handles ALL business logic, data transformations,
 * and default value resolution. The node-factory should receive clean, normalized
 * data that requires no further processing - just direct Figma API calls.
 * 
 * This module is responsible for:
 * - Converting CSS units to pixels
 * - Resolving layout conflicts
 * - Normalizing margins to wrappers
 * - Optimizing images and SVGs
 * - Generating meaningful layer names
 * - Cleaning up redundant properties
 * 
 * The goal is to make node-factory as simple and reliable as possible.
 */

import type { NodeData, BoxModel } from '@rosetta/types';
import { isTransparent, isPositiveNumber, toNumber, PerformanceLogger, needsNeutralWrapper, createNeutralWrapper, debugNode } from '@rosetta/utils';
import { DIMENSIONS } from '@rosetta/constants';

// Import specialized modules
import { detectCircularReferences, validateProperties, validateBounds } from './validation';
import { convertUnits } from './units';
import { resolveLayoutConflicts, normalizePositioning, handleOverflow, applyLayoutDefaults, processInlineLayoutGrouping, resetInlineWrapperCounter } from './layout';
import { collapseMargins, mergeAdjacentTextNodes, processPseudoElements, optimizeImages, normalizeNode, generateLayerNames, optimizeLayout, applyAlignSelfWrappers } from './optimization';
import { applyTypographyDefaults, applyBorderDefaults } from './css-conversion';

// Re-export error handler for use by other packages
export { errorReporter } from './error-handler';

// === MAIN FUNCTION ===

/**
 * Main preprocessing function - transforms raw JSON data into Figma-ready structure
 * @param data - The raw root node data from JSON
 * @returns Normalized root data ready for processing
 */
export function preprocessData(data: NodeData): NodeData {
  return PerformanceLogger.time('preprocessData', () => {
    console.log('Starting preprocessing...');
    
    // Reset counter for deterministic inline wrapper IDs
    resetInlineWrapperCounter();
    
    // Count nodes for performance metrics
    const nodeCount = countNodes(data);
    const depth = calculateDepth(data);
    
    validateInputData(data); // Check for circular references
    let processed = ensureNeutralRoot(data); // Add neutral wrapper if needed
    processed = prepareDataStructure(processed); // Add parent context, prune invisible nodes
    processed = applyDataTransformations(processed); // Apply defaults, validate, convert units, resolve layout
    processed = optimizeDataStructure(processed); // Collapse margins, merge text, optimize images
    processed = finalizeProcessing(processed); // Clean defaults, validate sizing, strip undefined

    // Log dataset metrics
    PerformanceLogger.logMetrics({ 
      operation: 'preprocessData-complete', 
      duration: 0, // Will be overridden by timer
      nodeCount, 
      depth 
    });
    
    console.log('Preprocessing complete');
    return processed;
  });
}

// === LEVEL 1: PIPELINE ORCHESTRATION ===

function validateInputData(data: NodeData): void {
  detectCircularReferences(data);
}

function ensureNeutralRoot(data: NodeData): NodeData {
  return PerformanceLogger.time('ensureNeutralRoot', () => {
    if (needsNeutralWrapper(data)) {
      console.log('Adding neutral root wrapper for:', data.display || data.position || 'complex styling');
      return createNeutralWrapper(data);
    }
    return data;
  });
}

function prepareDataStructure(data: NodeData): NodeData {
  let processed = addParentDisplayStyle(data, undefined, undefined, undefined);
  
  const invisiblePrunedResult = pruneInvisibleNodes(processed);
  if (invisiblePrunedResult === null) {
    processed = createFallbackNode();
  } else {
    processed = invisiblePrunedResult;
  }
  
  processed = processPseudoElements(processed); // Move psuedo elements to children
  
  return processed;
}

function applyDataTransformations(data: NodeData): NodeData {
  let processed = resolveDefaults(data); // Fill missing properties with sensible defaults
  processed = validateProperties(processed); // Validate values, fix invalid ones with fallbacks
  processed = convertUnits(processed); // Convert CSS units (px, %, em) to pixels
  processed = validateBounds(processed); // Ensure dimensions are within reasonable limits
  processed = resolveLayoutConflicts(processed); // Convert CSS display modes to Figma layout properties
  processed = processInlineLayoutGrouping(processed); // Group consecutive inline children in horizontal wrappers
  processed = normalizePositioning(processed); // Handle absolute/relative positioning
  processed = handleOverflow(processed); // Set clipsContent based on CSS overflow
  
  return processed;
}

function optimizeDataStructure(data: NodeData): NodeData {
  let processed = collapseMargins(data); // Merge adjacent margins using CSS collapse rules
  processed = mergeAdjacentTextNodes(processed); // Combine consecutive text nodes
  processed = optimizeImages(processed); // Generate placeholder colors for images
  processed = normalizeNode(processed); // Clean up redundant properties
  processed = applyAlignSelfWrappers(processed); // Wrap align-self items for Figma alignment
  processed = generateLayerNames(processed); // Create meaningful Figma layer names
  processed = optimizeLayout(processed, true); // Apply final layout optimizations
  
  return processed;
}

function finalizeProcessing(data: NodeData): NodeData {
  let processed = cleanupDefaults(data); // Remove properties that match default values
  // Sizing constraints are now handled by SizingConstraintsCommand during node creation
  // Note: removeUndefinedPropertiesRecursively moved to after layout configuration
  writeDebugOutput(processed); // Log final structure to console for debugging
  return processed;
}

function removeUndefinedPropertiesRecursively(node: NodeData): NodeData {
  const cleaned = { ...node };
  
  // Remove undefined properties from this node
  for (const key in cleaned) {
    if (cleaned[key as keyof NodeData] === undefined) {
      delete cleaned[key as keyof NodeData];
    }
  }
  
  // Recursively clean children
  if (cleaned.children) {
    cleaned.children = cleaned.children.map(child => removeUndefinedPropertiesRecursively(child));
  }
  
  return cleaned;
}

// === LEVEL 2: CORE TRANSFORMATION FUNCTIONS ===

function addParentDisplayStyle(node: NodeData, parentDisplay?: string, parentGridProps?: { minWidth?: number; layoutGrow?: number }, parentFlexProps?: { flexDirection?: string; alignItems?: string; justifyContent?: string }): NodeData {
  const nodeWithParent = { ...node, parentDisplay };
  
  // If parent is a flex container, apply flex properties to this child
  if (parentDisplay === 'flex' && parentFlexProps) {
    nodeWithParent.parentFlexDirection = parentFlexProps.flexDirection;
    nodeWithParent.parentAlignItems = parentFlexProps.alignItems;
    nodeWithParent.parentJustifyContent = parentFlexProps.justifyContent;
  }
  
  // If parent is a grid container, apply grid properties to this child
  if (parentDisplay === 'grid' && parentGridProps) {
    if (parentGridProps.minWidth) {
      nodeWithParent.figmaGridMinWidth = parentGridProps.minWidth;
    }
    if (parentGridProps.layoutGrow) {
      nodeWithParent.figmaGridLayoutGrow = parentGridProps.layoutGrow;
    }
  }
  
  if (node.children) {
    // Pass grid properties to children if this node is a grid container
    const gridProps = node.display === 'grid' ? {
      minWidth: node.figmaGridMinWidth || 300, // Default minWidth for grid children
      layoutGrow: 1 // Default layoutGrow for grid children (1fr behavior)
    } : undefined;
    
    // Pass flex properties to children if this node is a flex container
    const flexProps = node.display === 'flex' ? {
      flexDirection: node.flexDirection || 'row',
      alignItems: node.alignItems || 'stretch',
      justifyContent: node.justifyContent || 'flex-start'
    } : undefined;
    
    // Determine if any child has flexGrow > 0 (for sibling context)
    const hasSiblingWithFlexGrow = node.display === 'flex' && node.children.some(
      child => child.flexGrow && child.flexGrow > 0
    );
    
    nodeWithParent.children = node.children.map(child => {
      const childWithContext = addParentDisplayStyle(child, node.display || 'block', gridProps, flexProps);
      childWithContext.parentChildCount = node.children!.length;
      if (hasSiblingWithFlexGrow && !(child.flexGrow && child.flexGrow > 0)) {
        childWithContext.siblingHasFlexGrow = true;
      }
      return childWithContext;
    });
  }
  
  return nodeWithParent;
}

function pruneInvisibleNodes(node: NodeData): NodeData | null {
  // Early exit for display:none (prunes entire subtree)
  if (node.display === 'none') {
    return null;
  }
  
  // Collapsed CSS grid containers (e.g., accordion panels using grid-template-rows: 0fr)
  // These have height:0 but non-zero width and contain children that should stay hidden.
  // Prune the entire subtree — don't promote children.
  if (isCollapsedGridContainer(node)) {
    return null;
  }
  
  // Filter out 0x0 nodes — these are elements hidden via CSS (e.g., display:none
  // via media queries, visibility:collapse). Even if they have text content, they're
  // invisible at the captured viewport size and shouldn't create Figma nodes.
  if (node.width === 0 && node.height === 0 && !hasLayoutImpact(node)) {
    return null;
  }
  
  // Process children recursively
  if (node.children) {
    const processedChildren = node.children
      .map(child => pruneInvisibleNodes(child))
      .filter((child): child is NodeData => child !== null);
    
    node = { ...node, children: processedChildren };
  }
  
  // Check if node is visually invisible (no content, no styling)
  const isInvisible = (
    (node.width === 0 && node.height === 0) &&
    isTransparent(node.backgroundColor || '') &&
    (!node.borderWidth || node.borderWidth === 0) &&
    (!node.children || node.children.length === 0) &&
    !node.text &&
    !hasLayoutImpact(node)
  );
  
  return isInvisible ? null : node;
}

function createFallbackNode(): NodeData {
  return {
    tag: 'DIV',
    width: 100,
    height: 100,
    display: 'block',
    fontFamily: 'Inter',
    fontWeight: '400',
    fontSize: 16,
    textAlign: 'center',
    color: '#000000',
    backgroundColor: 'rgba(0, 0, 0, 0)',
    x: 0,
    y: 0,
    name: 'Empty Container'
  };
}

function resolveDefaults(node: NodeData): NodeData {
  const resolved = { ...node };
  
  
  if (!resolved.display) resolved.display = 'block';
  if (resolved.display === 'flex' && !resolved.flexDirection) resolved.flexDirection = 'row';
  if (!resolved.padding) resolved.padding = { top: 0, right: 0, bottom: 0, left: 0 };
  if (!resolved.fontFamily) resolved.fontFamily = 'Inter';
  if (!resolved.fontWeight) resolved.fontWeight = '400';
  if (!resolved.fontSize) resolved.fontSize = 16;
  if (!resolved.textAlign) resolved.textAlign = 'center';
  if (!resolved.color) resolved.color = '#000000';
  if (!resolved.backgroundColor) resolved.backgroundColor = 'rgba(0, 0, 0, 0)';
  
  applyBorderDefaults(resolved);
  applyLayoutDefaults(resolved);
  applyTypographyDefaults(resolved);
  
  
  // Don't apply dimension defaults here - let unit conversion happen first
  
  if (resolved.children) {
    resolved.children = resolved.children.map((child, index) => {
      const processedChild = resolveDefaults(child);
      return processedChild;
    });
  }
  
  
  return resolved;
}

function cleanupDefaults(node: NodeData): NodeData {
  const cleaned = { ...node };
  
  if (cleaned.padding && isZeroBoxModel(cleaned.padding)) delete cleaned.padding;
  if (cleaned.borderWidth === 0) {
    delete cleaned.borderWidth;
    delete cleaned.borderColor;
    delete cleaned.borderStyle;
  }
  if (cleaned.opacity === 1) delete cleaned.opacity;
  if (cleaned.letterSpacing === 0) delete cleaned.letterSpacing;
  if (cleaned.lineHeight === 'normal') delete cleaned.lineHeight;
  if (cleaned.textDecoration === 'none') delete cleaned.textDecoration;
  if (cleaned.textTransform === 'none') delete cleaned.textTransform;
  if (cleaned.zIndex === 0 && (!cleaned.position || cleaned.position === 'static')) delete cleaned.zIndex;
  
  if (cleaned.display !== 'flex' && cleaned.parentDisplay !== 'flex') {
    if (cleaned.flexGrow === 0) delete cleaned.flexGrow;
    if (cleaned.flexShrink === 1) delete cleaned.flexShrink;
  }
  
  if (cleaned.children) {
    cleaned.children = cleaned.children.map(child => cleanupDefaults(child));
  }
  
  return cleaned;
}

// === HELPER FUNCTIONS ===

function hasLayoutImpact(node: NodeData): boolean {
  return !!(node.display === 'flex') ||
         !!(node.position === 'absolute' || node.position === 'relative' || node.position === 'fixed') ||
         !!(node.margin && (node.margin.top || node.margin.right || node.margin.bottom || node.margin.left)) ||
         !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left)) ||
         isPositiveNumber(node.gap) ||
         !!(node.flexGrow && node.flexGrow > 0) ||
         !!(node.flexShrink && node.flexShrink !== 1) ||
         !!(node.zIndex && node.zIndex !== 0);
}

/**
 * Detects CSS collapse pattern: grid container with height:0 and gridTemplateRows containing "0fr".
 * This is the standard pattern for animating accordion/details collapse using CSS Grid.
 * The container's children should remain hidden — not promoted to the parent.
 */
function isCollapsedGridContainer(node: NodeData): boolean {
  if (node.display !== 'grid') return false;
  if (node.height !== 0) return false;
  const gridRows = node.gridTemplateRows as string | undefined;
  if (!gridRows) return false;
  return gridRows.includes('0fr');
}

function isZeroBoxModel(boxModel: BoxModel): boolean {
  return boxModel.top === 0 && 
         boxModel.right === 0 && 
         boxModel.bottom === 0 && 
         boxModel.left === 0;
}

function writeDebugOutput(data: NodeData): void {
  // Debug output disabled to reduce console noise
  // To re-enable, uncomment the lines below:
  // console.log('=== PREPROCESSED DATA DEBUG ===');
  // console.log(JSON.stringify(data, null, 2));
  // console.log('=== END DEBUG DATA ===');
  
  // Debug specific nodes after preprocessing
  debugPreprocessorOutput(data);
}

function debugPreprocessorOutput(node: NodeData): void {
  if (node.nodeId) {
    debugNode(node.nodeId, 'preprocessor-output', {
      width: node.width,
      height: node.height,
      display: node.display,
      figmaLayoutSizingVertical: node.figmaLayoutSizingVertical,
      figmaLayoutSizingHorizontal: node.figmaLayoutSizingHorizontal
    });
  }
  
  if (node.children) {
    node.children.forEach(child => debugPreprocessorOutput(child));
  }
}

function countNodes(node: NodeData, visited = new Set<NodeData>()): number {
  if (visited.has(node)) {
    return 0; // Skip circular references
  }
  
  visited.add(node);
  let count = 1;
  
  if (node.children) {
    count += node.children.reduce((sum, child) => sum + countNodes(child, visited), 0);
  }
  
  visited.delete(node);
  return count;
}

function calculateDepth(node: NodeData, currentDepth: number = 0, visited = new Set<NodeData>()): number {
  if (visited.has(node)) {
    return currentDepth; // Skip circular references
  }
  
  if (!node.children || node.children.length === 0) {
    return currentDepth;
  }
  
  visited.add(node);
  const maxDepth = Math.max(...node.children.map(child => calculateDepth(child, currentDepth + 1, visited)));
  visited.delete(node);
  
  return maxDepth;
}