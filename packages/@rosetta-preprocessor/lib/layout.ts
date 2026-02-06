/**
 * Layout Conflict Resolution and Configuration
 * 
 * DESIGN PRINCIPLE: Resolve CSS layout conflicts and apply Figma-compatible defaults
 * 
 * This module handles layout conflict resolution, positioning normalization, and applies
 * appropriate Figma layout configurations based on CSS display types. It ensures that
 * conflicting CSS properties are resolved before node creation and that all elements
 * receive proper Figma layout settings.
 */

import type { NodeData } from '@rosetta/types';
import { toNumber, isPositiveNumber } from '@rosetta/utils';
import { DIMENSIONS } from '@rosetta/constants';
import { calculateLayoutConfig } from './layout-rules';

// Counter for deterministic inline wrapper IDs
let inlineWrapperCounter = 0;

// Reset counter for testing
export function resetInlineWrapperCounter(): void {
  inlineWrapperCounter = 0;
}

// === MAIN FUNCTIONS ===

export function processInlineLayoutGrouping(node: NodeData): NodeData {
  const processed = { ...node };
  
  // Skip flex/grid containers (Rule 4)
  if (processed.display === 'flex' || processed.display === 'grid') {
    if (processed.children) {
      processed.children = processed.children.map(child => processInlineLayoutGrouping(child));
    }
    return processed;
  }
  
  if (processed.children && processed.children.length > 0) {
    const childDisplayTypes = processed.children.map(child => child.display || 'block');
    const inlineTypes = ['inline', 'inline-block'];
    const allInline = childDisplayTypes.every(display => inlineTypes.indexOf(display) !== -1);
    
    if (allInline) {
      // Rule 1: Pure inline parent conversion
      processed.figmaLayoutMode = 'HORIZONTAL';
      processed.children = processed.children.map(child => processInlineLayoutGrouping(child));
    } else {
      // Rule 2: Mixed content inline grouping
      processed.children = groupConsecutiveInlineChildren(processed.children);
    }
  }
  
  return processed;
}

function groupConsecutiveInlineChildren(children: NodeData[]): NodeData[] {
  const result: NodeData[] = [];
  const inlineTypes = ['inline', 'inline-block'];
  let currentInlineGroup: NodeData[] = [];
  
  for (const child of children) {
    const isInline = inlineTypes.indexOf(child.display || 'block') !== -1;
    
    if (isInline) {
      currentInlineGroup.push(processInlineLayoutGrouping(child));
    } else {
      // Flush current inline group if it has 2+ items
      if (currentInlineGroup.length >= 2) {
        result.push(createInlineWrapper(currentInlineGroup));
      } else if (currentInlineGroup.length === 1) {
        result.push(currentInlineGroup[0]);
      }
      
      currentInlineGroup = [];
      result.push(processInlineLayoutGrouping(child));
    }
  }
  
  // Handle remaining inline group
  if (currentInlineGroup.length >= 2) {
    result.push(createInlineWrapper(currentInlineGroup));
  } else if (currentInlineGroup.length === 1) {
    result.push(currentInlineGroup[0]);
  }
  
  return result;
}

function createInlineWrapper(inlineChildren: NodeData[]): NodeData {
  const wrapperId = `inline-wrapper-${++inlineWrapperCounter}`;
  
  // Rule 3: Margin hoisting
  const firstChild = inlineChildren[0];
  const lastChild = inlineChildren[inlineChildren.length - 1];
  
  // Collect vertical margins from all children to find max values
  let maxTopMargin = 0;
  let maxBottomMargin = 0;
  
  inlineChildren.forEach(child => {
    if (child.margin?.top) {
      maxTopMargin = Math.max(maxTopMargin, typeof child.margin.top === 'number' ? child.margin.top : 0);
    }
    if (child.margin?.bottom) {
      maxBottomMargin = Math.max(maxBottomMargin, typeof child.margin.bottom === 'number' ? child.margin.bottom : 0);
    }
  });
  
  const wrapperMargin = {
    top: maxTopMargin,
    right: 0,
    bottom: maxBottomMargin,
    left: 0
  };
  
  // Clear vertical margins from all children, preserve horizontal margins
  inlineChildren.forEach(child => {
    if (child.margin) {
      child.margin = {
        ...child.margin,
        top: 0,
        bottom: 0
      };
    }
  });
  
  return {
    nodeId: wrapperId,
    tag: 'DIV_INLINE_WRAPPER',
    name: 'Inline Wrapper',
    display: 'block',
    width: 0,
    height: 0,
    backgroundColor: 'rgba(0, 0, 0, 0)',
    figmaLayoutMode: 'HORIZONTAL',
    figmaLayoutWrap: 'WRAP',
    figmaLayoutSizingHorizontal: 'HUG',
    figmaLayoutSizingVertical: 'HUG',
    margin: wrapperMargin,
    children: inlineChildren
  };
}

export function resolveLayoutConflicts(node: NodeData): NodeData {
  const resolved = { ...node };
  
  if (resolved.display === 'flex' && resolved.float) delete resolved.float;
  // Don't normalize relative positioning for neutral wrappers
  if (resolved.position === 'relative' && !hasPositionOffsets(resolved) && !resolved.isNeutralWrapper) {
    resolved.position = 'static';
  }

  
  if (resolved.children) {
    resolved.children = resolved.children.map(child => resolveLayoutConflicts(child));
  }
  
  return resolved;
}

export function normalizePositioning(node: NodeData): NodeData {
  const normalized = { ...node };
  
  // Determine if element is positioned
  const position = normalized.position || 'static';
  normalized.isPositioned = position !== 'static';
  normalized.positioningContext = position as any;
  
  // Calculate computed position for positioned elements
  if (normalized.isPositioned) {
    calculateComputedPosition(normalized);
  }
  
  // Clean up relative positioning without offsets (except for neutral wrappers)
  if (normalized.position === 'relative' && !hasPositionOffsets(normalized) && !normalized.isNeutralWrapper) {
    normalized.position = 'static';
    normalized.isPositioned = false;
  }
  
  if (normalized.children) {
    normalized.children = normalized.children.map(child => normalizePositioning(child));
  }
  
  return normalized;
}

export function handleOverflow(node: NodeData): NodeData {
  const processed = { ...node };
  
  // Convert CSS overflow to Figma clipsContent
  if (processed.overflow === 'visible') {
    processed.clipsContent = false;
    delete processed.overflow;
  } else if (processed.overflow === 'hidden' || processed.overflow === 'scroll' || processed.overflow === 'auto') {
    processed.clipsContent = true;
    delete processed.overflow;
  }
  
  if (processed.children) {
    processed.children = processed.children.map(child => handleOverflow(child));
  }
  
  return processed;
}

export function applyLayoutDefaults(node: NodeData): void {
  console.log('🔍 LAYOUT DEBUG: applyLayoutDefaults START for node:', node.nodeId || 'unknown', 'display:', node.display, 'figmaGridAutoFit:', node.figmaGridAutoFit);
  
  // Resolve display type before layout configuration
  node.display = determineDisplayType(node);
  
  console.log('🔍 LAYOUT DEBUG: After determineDisplayType for node:', node.nodeId || 'unknown', 'display:', node.display, 'figmaGridAutoFit:', node.figmaGridAutoFit);
  
  // Apply display-specific modifications BEFORE layout configuration
  applyDisplaySpecificModifications(node);
  
  if (node.tag === 'BUTTON') {
    node.primaryAxisAlignItems = "CENTER";
    node.counterAxisAlignItems = "CENTER";
  }
  
  if ((node.display === 'block' || node.display === 'inline-block') && node.textAlign === 'center') {
    node.counterAxisAlignItems = "CENTER";
  }
  
  if (node.display === 'flex') {
    applyFlexDefaults(node);
  }
  
  if (node.display === 'grid') {
    console.log('🔍 LAYOUT DEBUG: Applying grid defaults for node:', node.nodeId || 'unknown');
    applyGridDefaults(node);
    console.log('🔍 LAYOUT DEBUG: After applyGridDefaults for node:', node.nodeId || 'unknown', 'figmaGridAutoFit:', node.figmaGridAutoFit);
  }
  
  // Process grid item positioning regardless of display type
  if (node.gridColumn || node.gridRow || node.gridArea) {
    applyGridItemDefaults(node);
  }
  
  if (!node.primaryAxisAlignItems && !node.counterAxisAlignItems) {
    const alignments = getDefaultAlignmentForDisplayType(node.display || 'block', node.parentDisplay);
    if (alignments.primaryAxisAlignItems) node.primaryAxisAlignItems = alignments.primaryAxisAlignItems as any;
    if (alignments.counterAxisAlignItems) node.counterAxisAlignItems = alignments.counterAxisAlignItems as any;
  }
  
  // Use centralized layout rules system
  const layoutConfig = calculateLayoutConfig(node);
  console.log('🔍 LAYOUT DEBUG: Layout config for node:', node.nodeId || 'unknown', 'layoutConfig:', layoutConfig);
  
  // Map of layout config keys to node property names
  const propertyMap = {
    layoutMode: 'figmaLayoutMode',
    primaryAxisSizingMode: 'figmaPrimaryAxisSizingMode',
    counterAxisSizingMode: 'figmaCounterAxisSizingMode',
    layoutWrap: 'figmaLayoutWrap',
    itemSpacing: 'figmaItemSpacing',
    counterAxisSpacing: 'figmaCounterAxisSpacing',
    figmaLayoutSizingVertical: 'figmaLayoutSizingVertical',
    figmaLayoutSizingHorizontal: 'figmaLayoutSizingHorizontal',
    figmaLayoutAlign: 'figmaLayoutAlign',
    figmaLayoutGrow: 'figmaLayoutGrow'
  };
  
  // Apply properties based on layout config (including undefined to unset)
  for (const configKey in propertyMap) {
    const nodeProperty = propertyMap[configKey as keyof typeof propertyMap];
    const value = layoutConfig[configKey as keyof typeof layoutConfig];
    (node as any)[nodeProperty] = value;
  }
  
  if (node.display === 'flex' && node.margin) {
    node.flexContainerWithMargin = true;
  }
  
  console.log('🔍 LAYOUT DEBUG: applyLayoutDefaults END for node:', node.nodeId || 'unknown', 'display:', node.display, 'figmaGridAutoFit:', node.figmaGridAutoFit, 'figmaLayoutMode:', node.figmaLayoutMode);
  
  // Clean up undefined properties after layout configuration
  removeUndefinedPropertiesRecursively(node);
}

/**
 * Remove undefined properties recursively from node and all children
 */
function removeUndefinedPropertiesRecursively(node: NodeData): void {
  // Remove undefined properties from this node
  for (const key in node) {
    if (node[key as keyof NodeData] === undefined) {
      delete node[key as keyof NodeData];
    }
  }
  
  // Recursively clean children
  if (node.children) {
    node.children.forEach(child => removeUndefinedPropertiesRecursively(child));
  }
}

export function determineSizingMode(node: NodeData, axis: 'horizontal' | 'vertical'): 'FIXED' | 'AUTO' {
  const isHorizontal = axis === 'horizontal';
  const dimension = isHorizontal ? node.width : node.height;
  
  // FIXED: Only for explicit pixel dimensions
  if (dimension && typeof dimension === 'number') {
    return 'FIXED';
  }
  
  // AUTO: Everything else (auto, percentage, flex-grow, content-based)
  return 'AUTO';
}

export function detectSizingConflicts(parent: NodeData, children: NodeData[]): {
  hasConflicts: boolean;
  recommendations: { parentSizing?: 'FIXED' | 'AUTO'; childIndex?: number }[];
} {
  const recommendations: { parentSizing?: 'FIXED' | 'AUTO'; childIndex?: number }[] = [];
  let hasConflicts = false;
  
  if (!parent.display || parent.display !== 'flex') {
    return { hasConflicts, recommendations };
  }
  
  const flexDirection = parent.flexDirection || 'row';
  const primaryAxis = flexDirection === 'column' ? 'vertical' : 'horizontal';
  
  // Check for children that need FILL behavior (percentage or flex-grow)
  children.forEach((child, index) => {
    const needsFill = child.flexGrow || 
                     (primaryAxis === 'horizontal' && child.widthCSS === '100%') ||
                     (primaryAxis === 'vertical' && child.heightCSS === '100%');
    
    if (needsFill) {
      // Child needs FILL, force parent to FIXED to prevent deadlock
      hasConflicts = true;
      recommendations.push({ parentSizing: 'FIXED', childIndex: index });
    }
  });
  
  return { hasConflicts, recommendations };
}

// === DISPLAY-SPECIFIC MODIFICATIONS ===

/**
 * Apply display-specific modifications (text, alignment) before layout configuration
 */
function applyDisplaySpecificModifications(node: NodeData): void {
  switch (node.display) {
    case 'table':
      node.text = 'Unsupported: display: table';
      break;
    case 'table-cell':
      node.text = 'Unsupported: display: table-cell';
      break;
    case 'table-row':
      node.text = 'Unsupported: display: table-row';
      break;
    case 'list-item':
      const bullet = node.tag === 'ol' ? '1. ' : '• ';
      node.text = bullet + (node.text || '');
      break;
    case 'table-caption':
      node.textAlign = 'center';
      break;
  }
}

// === LAYOUT DEFAULTS ===


function applyFlexDefaults(node: NodeData): void {
  if (node.justifyContent) {
    if (node.gap && typeof node.gap === 'number' && node.gap > 0 && node.justifyContent === 'space-between') {
      node.primaryAxisAlignItems = 'MIN';
    } else {
      node.primaryAxisAlignItems = convertJustifyContentToFigma(node.justifyContent) as any;
    }
  }
  
  if (node.alignItems) {
    node.counterAxisAlignItems = convertAlignItemsToFigma(node.alignItems) as any;
  }
}

function applyGridDefaults(node: NodeData): void {
  // Extract minWidth from gridTemplateColumns like "repeat(auto-fit, minmax(300px, 1fr))"
  if (node.gridTemplateColumns) {
    const minWidthMatch = node.gridTemplateColumns.match(/minmax\((\d+)px/);
    if (minWidthMatch) {
      node.figmaGridMinWidth = parseInt(minWidthMatch[1]);
      node.figmaGridLayoutGrow = 1; // 1fr behavior
    }
    
    // Detect repeat(auto-fit, ...) pattern for post-processing
    if (node.gridTemplateColumns.includes('repeat(auto-fit')) {
      node.figmaGridAutoFit = true;
      console.log('🔍 GRID DEBUG: Set figmaGridAutoFit=true for node:', node.nodeId || 'unknown', 'display:', node.display);
    }
  }
  
  // Don't override figmaLayoutMode here - let calculateLayoutConfig handle it
}

function applyGridItemDefaults(node: NodeData): void {
  // Grid items get layoutGrow and minWidth from parent grid
  // This will be handled in post-processor when we have parent context
  // For now, just mark that this node is a grid item
  if (node.gridColumn || node.gridRow || node.gridArea) {
    node.isGridItem = true;
  }
}

// === DISPLAY TYPE RESOLUTION ===

function getDefaultDisplayType(nodeType: string): string {
  switch (nodeType?.toLowerCase()) {
    case 'div':
    case 'p':
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
    case 'section':
    case 'article':
      return 'block';
    case 'span':
    case 'a':
    case 'strong':
    case 'em':
    case 'code':
      return 'inline';
    case 'button':
    case 'input':
    case 'img':
      return 'inline-block';
    default:
      return 'block';
  }
}

function determineDisplayType(node: NodeData): string {
  const defaultDisplay = getDefaultDisplayType(node.tag || '');
  const originalDisplay = node.display;
  
  // If display is already set, preserve it unless we have a specific override
  if (node.display) {
    // For semantic HTML elements, prefer their default display over captured CSS
    // This handles cases where CSS resets change button display to block
    if (node.tag === 'BUTTON' && node.display === 'block') {
      console.log('🔍 DISPLAY DEBUG: Button display override:', node.nodeId || 'unknown', 'from', node.display, 'to', defaultDisplay);
      return defaultDisplay; // Use 'inline-block' for buttons
    }
    
    // Preserve existing display value for all other cases
    console.log('🔍 DISPLAY DEBUG: Preserving display for node:', node.nodeId || 'unknown', 'display:', node.display, 'figmaGridAutoFit:', node.figmaGridAutoFit);
    return node.display;
  }
  
  // Only use default if no display is set
  console.log('🔍 DISPLAY DEBUG: Using default display for node:', node.nodeId || 'unknown', 'tag:', node.tag, 'defaultDisplay:', defaultDisplay);
  return defaultDisplay;
}

// === HELPER FUNCTIONS ===

function hasPositionOffsets(node: NodeData): boolean {
  return !!(node.top || node.right || node.bottom || node.left);
}

function calculateComputedPosition(node: NodeData): void {
  // Preserve original CSS positioning properties for post-processor
  // Don't calculate computed positions here - let post-processor handle CSS constraints
  
  // Only store the original position properties that were explicitly set
  if (node.top !== undefined) {
    node.cssTop = toNumber(node.top);
  }
  if (node.right !== undefined) {
    node.cssRight = toNumber(node.right);
  }
  if (node.bottom !== undefined) {
    node.cssBottom = toNumber(node.bottom);
  }
  if (node.left !== undefined) {
    node.cssLeft = toNumber(node.left);
  }
}

function getDefaultAlignmentForDisplayType(display: string, parentDisplay?: string): {
  primaryAxisAlignItems?: string;
  counterAxisAlignItems?: string;
} {
  if (display === 'flex') {
    return {
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN'
    };
  }
  
  return {};
}

function convertJustifyContentToFigma(justifyContent: string): string {
  switch (justifyContent) {
    case 'flex-start':
    case 'start':
      return 'MIN';
    case 'flex-end':
    case 'end':
      return 'MAX';
    case 'center':
      return 'CENTER';
    case 'space-between':
      return 'SPACE_BETWEEN';
    default:
      return 'MIN';
  }
}

function convertAlignItemsToFigma(alignItems: string): string {
  switch (alignItems) {
    case 'flex-start':
    case 'start':
      return 'MIN';
    case 'flex-end':
    case 'end':
      return 'MAX';
    case 'center':
      return 'CENTER';
    case 'stretch':
      return 'CENTER'; // Figma doesn't have stretch for counter axis
    default:
      return 'MIN';
  }
}