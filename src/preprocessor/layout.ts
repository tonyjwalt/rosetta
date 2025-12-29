import { NodeData } from '../types';
import { toNumber, isPositiveNumber } from '../utils';
import { DIMENSIONS } from '../constants';

// === LAYOUT CONFLICT RESOLUTION ===

export function resolveLayoutConflicts(node: NodeData): NodeData {
  const resolved = { ...node };
  
  if (resolved.display === 'flex' && resolved.float) delete resolved.float;
  if (resolved.position === 'relative' && !hasPositionOffsets(resolved)) resolved.position = 'static';

  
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
  
  // Clean up relative positioning without offsets
  if (normalized.position === 'relative' && !hasPositionOffsets(normalized)) {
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
  const defaultDisplay = getDefaultDisplayType(node.type || '');
  return node.display || defaultDisplay;
}

// === LAYOUT DEFAULTS ===

export function applyLayoutDefaults(node: NodeData): void {
  // Resolve display type before layout configuration
  node.display = determineDisplayType(node);
  if (node.type === 'BUTTON') {
    node.primaryAxisAlignItems = "CENTER";
    node.counterAxisAlignItems = "CENTER";
  }
  
  if (node.display === 'block' && node.textAlign === 'center') {
    node.counterAxisAlignItems = "CENTER";
  }
  
  if (node.display === 'flex') {
    applyFlexDefaults(node);
  }
  
  if (node.display === 'grid') {
    applyGridDefaults(node);
  }
  
  // Process grid item positioning regardless of display type
  if (node.gridColumn || node.gridRow || node.gridArea) {
    applyGridItemDefaults(node);
  }
  
  if (!node.primaryAxisAlignItems && !node.counterAxisAlignItems) {
    const alignments = getDefaultAlignmentForDisplayType(node.display || 'block', node.parentDisplay);
    if (alignments.primaryAxisAlignItems) node.primaryAxisAlignItems = alignments.primaryAxisAlignItems;
    if (alignments.counterAxisAlignItems) node.counterAxisAlignItems = alignments.counterAxisAlignItems;
  }
  
  const layoutConfig = calculateFigmaLayoutConfig(node);
  node.figmaLayoutMode = layoutConfig.layoutMode;
  node.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
  node.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
  node.figmaLayoutWrap = layoutConfig.layoutWrap;
  node.figmaItemSpacing = layoutConfig.itemSpacing;
  node.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
  
  if (node.display === 'flex' && node.margin) {
    node.flexContainerWithMargin = true;
  }
}

function applyFlexDefaults(node: NodeData): void {
  if (node.justifyContent) {
    if (node.gap && typeof node.gap === 'number' && node.gap > 0 && node.justifyContent === 'space-between') {
      node.primaryAxisAlignItems = 'MIN';
    } else {
      node.primaryAxisAlignItems = convertJustifyContentToFigma(node.justifyContent);
    }
  }
  
  if (node.alignItems) {
    node.counterAxisAlignItems = convertAlignItemsToFigma(node.alignItems);
  }
}

function applyGridDefaults(node: NodeData): void {
  // CSS Grid maps to Figma's Grid Layout Mode
  node.figmaLayoutMode = 'GRID';
  
  // Extract minWidth from gridTemplateColumns like "repeat(auto-fit, minmax(300px, 1fr))"
  if (node.gridTemplateColumns) {
    const minWidthMatch = node.gridTemplateColumns.match(/minmax\((\d+)px/);
    if (minWidthMatch) {
      node.figmaGridMinWidth = parseInt(minWidthMatch[1]);
      node.figmaGridLayoutGrow = 1; // 1fr behavior
    }
  }
  
  // Don't set spacing here - it will be set after unit conversion
  
  // Grid containers should fill width and hug height
  node.figmaPrimaryAxisSizingMode = 'AUTO';
  node.figmaCounterAxisSizingMode = 'AUTO';
}

function applyGridItemDefaults(node: NodeData): void {
  // Grid items get layoutGrow and minWidth from parent grid
  // This will be handled in post-processor when we have parent context
  // For now, just mark that this node is a grid item
  if (node.gridColumn || node.gridRow || node.gridArea) {
    node.isGridItem = true;
  }
}

// === SMART SIZING DETECTION ===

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

// === FIGMA LAYOUT CONFIGURATION ===

export function calculateFigmaLayoutConfig(node: NodeData): {
  layoutMode: 'VERTICAL' | 'HORIZONTAL' | 'NONE' | 'GRID';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO' | 'FIXED';
  layoutWrap: 'NO_WRAP' | 'WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  const display = node.display || 'block';
  
  if (display === 'flex') {
    return calculateFlexConfig(node);
  } else if (display === 'grid') {
    return calculateGridConfig(node);
  } else if (display === 'inline-block') {
    return calculateInlineBlockConfig(node);
  } else if (display === 'block') {
    return calculateBlockConfig(node);
  } else {
    return calculateDefaultConfig();
  }
}

// === LAYOUT CONFIGURATION HELPERS ===

function calculateFlexConfig(node: NodeData): {
  layoutMode: 'VERTICAL' | 'HORIZONTAL';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO' | 'FIXED';
  layoutWrap: 'NO_WRAP' | 'WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  const flexDirection = node.flexDirection || 'row';
  const layoutMode = flexDirection === 'column' ? 'VERTICAL' : 'HORIZONTAL';
  const layoutWrap = (node.flexWrap === 'wrap' || node.flexWrap === 'wrap-reverse') ? 'WRAP' : 'NO_WRAP';
  const itemSpacing = (typeof node.gap === 'number') ? node.gap : 0;
  const counterAxisSpacing = layoutWrap === 'WRAP' ? itemSpacing : 0;
  
  // Use smart sizing detection with conflict resolution
  const primaryAxis = layoutMode === 'HORIZONTAL' ? 'horizontal' : 'vertical';
  const counterAxis = layoutMode === 'HORIZONTAL' ? 'vertical' : 'horizontal';
  
  let primaryAxisSizingMode = determineSizingMode(node, primaryAxis);
  let counterAxisSizingMode = determineSizingMode(node, counterAxis);
  
  // Apply conflict resolution if children need FILL
  if (node.children) {
    const conflicts = detectSizingConflicts(node, node.children);
    if (conflicts.hasConflicts) {
      primaryAxisSizingMode = 'FIXED';
    }
  }
  
  return {
    layoutMode,
    primaryAxisSizingMode,
    counterAxisSizingMode,
    layoutWrap,
    itemSpacing,
    counterAxisSpacing
  };
}

function calculateGridConfig(node: NodeData): {
  layoutMode: 'GRID';
  primaryAxisSizingMode: 'AUTO';
  counterAxisSizingMode: 'AUTO';
  layoutWrap: 'NO_WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  return {
    layoutMode: 'GRID',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'NO_WRAP',
    itemSpacing: node.figmaGridColumnGap || 0,
    counterAxisSpacing: node.figmaGridRowGap || 0
  };
}

function calculateInlineBlockConfig(node: NodeData): {
  layoutMode: 'HORIZONTAL';
  primaryAxisSizingMode: 'AUTO';
  counterAxisSizingMode: 'AUTO';
  layoutWrap: 'NO_WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  // Buttons with text and padding need auto-layout for proper centering
  if (node.type === 'BUTTON' && node.text && hasNonZeroPadding(node.padding)) {
    return {
      layoutMode: 'HORIZONTAL',
      primaryAxisSizingMode: 'AUTO',
      counterAxisSizingMode: 'AUTO',
      layoutWrap: 'NO_WRAP',
      itemSpacing: 0,
      counterAxisSpacing: 0
    };
  }
  
  return {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'NO_WRAP',
    itemSpacing: 0,
    counterAxisSpacing: 0
  };
}

function calculateBlockConfig(node: NodeData): {
  layoutMode: 'VERTICAL';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO';
  layoutWrap: 'NO_WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  const isInlineBlockWrapper = node.children?.length === 1 && node.children[0].display === 'inline-block';
  
  // Use smart sizing for vertical (primary) axis
  const primaryAxisSizingMode = isInlineBlockWrapper 
    ? 'AUTO' 
    : determineSizingMode(node, 'vertical');
  
  return {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode,
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'NO_WRAP',
    itemSpacing: 0,
    counterAxisSpacing: 0
  };
}

function calculateDefaultConfig(): {
  layoutMode: 'NONE';
  primaryAxisSizingMode: 'FIXED';
  counterAxisSizingMode: 'FIXED';
  layoutWrap: 'NO_WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  return {
    layoutMode: 'NONE',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'FIXED',
    layoutWrap: 'NO_WRAP',
    itemSpacing: 0,
    counterAxisSpacing: 0
  };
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

function convertJustifyContentToFigma(justifyContent: string): 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN' {
  switch (justifyContent) {
    case 'flex-start':
    case 'start':
      return 'MIN';
    case 'center':
      return 'CENTER';
    case 'flex-end':
    case 'end':
      return 'MAX';
    case 'space-between':
      return 'SPACE_BETWEEN';
    default:
      return 'MIN';
  }
}

function convertAlignItemsToFigma(alignItems: string): 'MIN' | 'CENTER' | 'MAX' {
  switch (alignItems) {
    case 'flex-start':
    case 'start':
      return 'MIN';
    case 'center':
      return 'CENTER';
    case 'flex-end':
    case 'end':
      return 'MAX';
    default:
      return 'MIN';
  }
}

function getDefaultAlignmentForDisplayType(
  display: string, 
  parentDisplay?: string
): { primaryAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'; counterAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX' } {
  return {
    primaryAxisAlignItems: 'MIN' as const,
    counterAxisAlignItems: 'MIN' as const
  };
}

function hasNonZeroPadding(padding?: any): boolean {
  if (!padding) return false;
  return toNumber(padding.top) > 0 || toNumber(padding.right) > 0 || toNumber(padding.bottom) > 0 || toNumber(padding.left) > 0;
}