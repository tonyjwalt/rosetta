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

import { NodeData } from './types';
import { isTransparent, isPositiveNumber, toNumber, validateColor, validateOpacity, validateDisplay, validateBorderStyle, validateTextAlign, validateFontWeight, parseFontFallbackChain } from './utils';
import type { BoxModel } from './types';
import { PLACEHOLDER_COLORS, DASH_PATTERNS, TEXT, UNIT_CONVERSION, DIMENSIONS, BOUNDS, VALIDATION } from './constants';

// === MAIN FUNCTION ===

/**
 * Main preprocessing function - transforms raw JSON data into Figma-ready structure
 * @param data - The raw root node data from JSON
 * @returns Normalized root data ready for processing
 */
export function preprocessData(data: NodeData): NodeData {
  console.log('Starting preprocessing...');
  
  validateInputData(data);
  let processed = prepareDataStructure(data);
  processed = applyDataTransformations(processed);
  processed = optimizeDataStructure(processed);
  processed = finalizeProcessing(processed);
  
  console.log('Preprocessing complete');
  return processed;
}

// === LEVEL 1: PIPELINE ORCHESTRATION ===

function validateInputData(data: NodeData): void {
  detectCircularReferences(data);
}

function prepareDataStructure(data: NodeData): NodeData {
  let processed = addParentDisplayStyle(data, undefined, undefined);
  
  const prunedResult = pruneInvisibleNodes(processed);
  if (prunedResult === null) {
    processed = createFallbackNode();
  } else {
    processed = prunedResult;
  }
  
  return processed;
}

function applyDataTransformations(data: NodeData): NodeData {
  let processed = resolveDefaults(data);
  processed = validateProperties(processed);
  processed = convertUnits(processed);
  processed = validateBounds(processed);
  processed = resolveLayoutConflicts(processed);
  processed = normalizePositioning(processed);
  processed = handleOverflow(processed);
  
  return processed;
}

function optimizeDataStructure(data: NodeData): NodeData {
  let processed = collapseMargins(data);
  processed = mergeAdjacentTextNodes(processed);
  processed = processPseudoElements(processed);
  processed = optimizeImages(processed);
  processed = normalizeNode(processed);
  processed = generateLayerNames(processed);
  processed = optimizeLayout(processed, true);
  
  return processed;
}

function finalizeProcessing(data: NodeData): NodeData {
  const processed = cleanupDefaults(data);
  writeDebugOutput(processed);
  return processed;
}

// === LEVEL 2: CORE TRANSFORMATION FUNCTIONS ===

function detectCircularReferences(node: NodeData, visited = new Set<NodeData>(), path: string[] = []): void {
  if (visited.has(node)) {
    const cyclePath = [...path, getNodeIdentifier(node)].join(' -> ');
    throw new Error(`Circular reference detected: ${cyclePath}`);
  }
  
  visited.add(node);
  const currentPath = [...path, getNodeIdentifier(node)];
  
  if (node.children) {
    for (const child of node.children) {
      detectCircularReferences(child, visited, currentPath);
    }
  }
  
  visited.delete(node);
}

function addParentDisplayStyle(node: NodeData, parentDisplay?: string, parentGridProps?: { minWidth?: number; layoutGrow?: number }): NodeData {
  const nodeWithParent = { ...node, parentDisplay };
  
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
    
    nodeWithParent.children = node.children.map(child => 
      addParentDisplayStyle(child, node.display || 'block', gridProps)
    );
  }
  
  return nodeWithParent;
}

function pruneInvisibleNodes(node: NodeData): NodeData | null {
  if (node.children) {
    const processedChildren = node.children
      .map(child => pruneInvisibleNodes(child))
      .filter((child): child is NodeData => child !== null);
    
    node = { ...node, children: processedChildren };
  }
  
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
    type: 'DIV',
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
    resolved.children = resolved.children.map(child => resolveDefaults(child));
  }
  
  return resolved;
}

function convertUnits(node: NodeData, viewportWidth: number = 1920, viewportHeight: number = 1080, baseFontSize: number = 16, parentWidth?: number, parentHeight?: number): NodeData {
  const converted = { ...node };
  const context = { viewportWidth, viewportHeight, baseFontSize, elementFontSize: node.fontSize, parentWidth, parentHeight };
  
  convertDimensionalUnits(converted, context);
  convertTypographyUnits(converted, context);
  convertBorderUnits(converted, context);
  convertBoxModelUnits(converted, context);
  convertGridUnits(converted, context);
  convertChildrenUnits(converted, context);
  normalizeNumericValues(converted);
  
  // Apply dimension defaults after unit conversion
  applyDimensionDefaults(converted);
  
  // Set grid spacing after unit conversion
  if (converted.display === 'grid') {
    applyGridSpacing(converted);
  }
  
  return converted;
}

// === LEVEL 3: SPECIALIZED TRANSFORMATION FUNCTIONS ===

function applyBorderDefaults(node: NodeData): void {
  if (node.borderStyle && isPositiveNumber(node.borderWidth)) {
    const dashPattern = convertBorderStyleToDashPattern(node.borderStyle, toNumber(node.borderWidth));
    if (dashPattern) node.dashPattern = dashPattern;
  }
}

function applyLayoutDefaults(node: NodeData): void {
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

function applyDimensionDefaults(node: NodeData): void {
  // Only apply defaults if values are undefined/null, not if they're 0 or string values
  if (node.width === undefined || node.width === null) node.width = DIMENSIONS.DEFAULT_WIDTH;
  if (node.height === undefined || node.height === null) node.height = DIMENSIONS.DEFAULT_HEIGHT;
  if (node.x === undefined || node.x === null) node.x = DIMENSIONS.DEFAULT_POSITION;
  if (node.y === undefined || node.y === null) node.y = DIMENSIONS.DEFAULT_POSITION;
  if (node.borderRadius === undefined || node.borderRadius === null) node.borderRadius = DIMENSIONS.DEFAULT_BORDER_RADIUS;
  if (node.display === 'flex') node.gap = toNumber(node.gap) || DIMENSIONS.DEFAULT_GAP;
}

function applyGridSpacing(node: NodeData): void {
  // Set grid spacing after unit conversion - prioritize gridColumnGap, then gap, then gridGap
  node.figmaGridColumnGap = toNumber(node.gridColumnGap) || toNumber(node.gap) || toNumber(node.gridGap) || 0;
  node.figmaGridRowGap = toNumber(node.gridRowGap) || toNumber(node.gap) || toNumber(node.gridGap) || 0;
}

function applyTypographyDefaults(node: NodeData): void {
  if (node.fontFamily) node.fontFallbackChain = parseFontFallbackChain(node.fontFamily);
  if (node.textAlign) node.textAlignFigma = convertTextAlignToFigma(node.textAlign);
  if (node.textDecoration) {
    const figmaDecoration = convertTextDecorationToFigma(node.textDecoration);
    if (figmaDecoration) node.textDecorationFigma = figmaDecoration;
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

// === LEVEL 4: UNIT CONVERSION FUNCTIONS ===

interface UnitContext {
  viewportWidth: number;
  viewportHeight: number;
  baseFontSize: number;
  elementFontSize?: number | string;
  parentWidth?: number;
  parentHeight?: number;
}

function convertDimensionalUnits(node: NodeData, context: UnitContext): void {
  node.width = convertToPixels(node.width, context, 'width');
  node.height = convertToPixels(node.height, context, 'height');
  node.x = convertToPixels(node.x, context, 'width');
  node.y = convertToPixels(node.y, context, 'height');
}

function convertTypographyUnits(node: NodeData, context: UnitContext): void {
  if (node.fontSize) node.fontSize = convertToPixels(node.fontSize, context);
  if (node.letterSpacing) node.letterSpacing = convertToPixels(node.letterSpacing, context);
  if (node.lineHeight && node.lineHeight !== 'normal') {
    const fontSize = typeof node.fontSize === 'number' ? node.fontSize : 16;
    node.lineHeightFigma = convertLineHeightToFigma(node.lineHeight, fontSize);
  }
}

function convertBorderUnits(node: NodeData, context: UnitContext): void {
  if (node.borderWidth) node.borderWidth = convertToPixels(node.borderWidth, context);
  if (node.borderRadius) node.borderRadius = convertToPixels(node.borderRadius, context);
}

function convertBoxModelUnits(node: NodeData, context: UnitContext): void {
  if (node.padding) node.padding = convertBoxModel(node.padding, context);
  if (node.margin) node.margin = convertBoxModel(node.margin, context);
  
  // Convert position offsets
  if (node.top !== undefined) node.top = convertToPixels(node.top, context, 'height');
  if (node.right !== undefined) node.right = convertToPixels(node.right, context, 'width');
  if (node.bottom !== undefined) node.bottom = convertToPixels(node.bottom, context, 'height');
  if (node.left !== undefined) node.left = convertToPixels(node.left, context, 'width');
}

function convertGridUnits(node: NodeData, context: UnitContext): void {
  if (node.gap) node.gap = convertToPixels(node.gap, context);
  if (node.gridGap) node.gridGap = convertToPixels(node.gridGap, context);
  if (node.gridColumnGap) node.gridColumnGap = convertToPixels(node.gridColumnGap, context);
  if (node.gridRowGap) node.gridRowGap = convertToPixels(node.gridRowGap, context);
}

function convertChildrenUnits(node: NodeData, context: UnitContext): void {
  if (node.children) {
    const childContext = {
      ...context,
      parentWidth: toNumber(node.width),
      parentHeight: toNumber(node.height)
    };
    
    node.children = node.children.map(child => {
      const convertedChild = convertUnits(child, context.viewportWidth, context.viewportHeight, context.baseFontSize, childContext.parentWidth, childContext.parentHeight);
      return convertedChild;
    });
  }
}

function normalizeNumericValues(node: NodeData): void {
  // Only convert to numbers if the values are not undefined/null
  if (node.width !== undefined && node.width !== null) node.width = toNumber(node.width);
  if (node.height !== undefined && node.height !== null) node.height = toNumber(node.height);
  if (node.x !== undefined && node.x !== null) node.x = toNumber(node.x);
  if (node.y !== undefined && node.y !== null) node.y = toNumber(node.y);
  if (node.fontSize !== undefined && node.fontSize !== null) node.fontSize = toNumber(node.fontSize);
  if (node.letterSpacing !== undefined && node.letterSpacing !== null) node.letterSpacing = toNumber(node.letterSpacing);
  if (node.borderWidth !== undefined && node.borderWidth !== null) node.borderWidth = toNumber(node.borderWidth);
  if (node.borderRadius !== undefined && node.borderRadius !== null) node.borderRadius = toNumber(node.borderRadius);
  
  // Convert grid gap values to numbers
  if (node.gap !== undefined && node.gap !== null) node.gap = toNumber(node.gap);
  if (node.gridGap !== undefined && node.gridGap !== null) node.gridGap = toNumber(node.gridGap);
  if (node.gridColumnGap !== undefined && node.gridColumnGap !== null) node.gridColumnGap = toNumber(node.gridColumnGap);
  if (node.gridRowGap !== undefined && node.gridRowGap !== null) node.gridRowGap = toNumber(node.gridRowGap);
  
  // Convert position offsets to numbers
  if (node.top !== undefined && node.top !== null) node.top = toNumber(node.top);
  if (node.right !== undefined && node.right !== null) node.right = toNumber(node.right);
  if (node.bottom !== undefined && node.bottom !== null) node.bottom = toNumber(node.bottom);
  if (node.left !== undefined && node.left !== null) node.left = toNumber(node.left);
}

function convertToPixels(
  value: number | string | undefined,
  context: UnitContext,
  property?: 'width' | 'height'
): number {
  if (value === undefined || value === null) {
    // Don't convert undefined/null values - let applyDimensionDefaults handle them
    return value as any;
  }
  if (typeof value === 'number') return value;
  
  const { numValue, unit } = parseValueAndUnit(value);
  if (numValue === null) return 0;
  if (!unit || unit === 'px') return numValue;
  
  return convertUnitToPixels(numValue, unit, context, property);
}

// === LEVEL 5: UTILITY AND HELPER FUNCTIONS ===

function getNodeIdentifier(node: NodeData): string {
  if (node.name) return `"${node.name}"`;
  if (node.text) return `Text("${node.text.substring(0, 20)}...")`;
  if (node.type) return node.type;
  return 'Unknown';
}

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

function convertBoxModel(boxModel: BoxModel, context: UnitContext): BoxModel {
  return {
    top: toNumber(convertToPixels(boxModel.top, context)),
    right: toNumber(convertToPixels(boxModel.right, context)),
    bottom: toNumber(convertToPixels(boxModel.bottom, context)),
    left: toNumber(convertToPixels(boxModel.left, context))
  };
}

function parseValueAndUnit(value: string): { numValue: number | null; unit: string } {
  const stringValue = String(value).trim();
  if (!stringValue) return { numValue: null, unit: '' };
  
  const match = stringValue.match(/^([+-]?\d*\.?\d+)(.*)$/);
  if (!match) return { numValue: null, unit: '' };
  
  return {
    numValue: parseFloat(match[1]),
    unit: match[2].trim().toLowerCase()
  };
}

function convertUnitToPixels(
  numValue: number,
  unit: string,
  context: UnitContext,
  property?: 'width' | 'height'
): number {
  switch (unit) {
    case '%':
      return convertPercentageUnits(numValue, context, property);
    case 'em':
      return convertRelativeUnits(numValue, context.elementFontSize, context);
    case 'rem':
      return numValue * context.baseFontSize;
    case 'vw':
    case 'vh':
    case 'vmin':
    case 'vmax':
      return convertViewportUnits(numValue, unit, context);
    case 'pt':
    case 'pc':
    case 'in':
    case 'cm':
    case 'mm':
      return convertAbsoluteUnits(numValue, unit);
    default:
      return numValue;
  }
}

function convertPercentageUnits(
  numValue: number,
  context: UnitContext,
  property?: 'width' | 'height'
): number {
  if (property === 'width' && context.parentWidth !== undefined) {
    return (numValue / 100) * context.parentWidth;
  }
  if (property === 'height' && context.parentHeight !== undefined) {
    return (numValue / 100) * context.parentHeight;
  }
  return (numValue / 100) * context.viewportWidth;
}

function convertRelativeUnits(
  numValue: number,
  elementFontSize: number | string | undefined,
  context: UnitContext
): number {
  const elementSize = typeof elementFontSize === 'string' 
    ? convertToPixels(elementFontSize, context)
    : (elementFontSize || context.baseFontSize);
  return numValue * elementSize;
}

function convertViewportUnits(
  numValue: number,
  unit: string,
  context: UnitContext
): number {
  switch (unit) {
    case 'vw':
      return (numValue / 100) * context.viewportWidth;
    case 'vh':
      return (numValue / 100) * context.viewportHeight;
    case 'vmin':
      return (numValue / 100) * Math.min(context.viewportWidth, context.viewportHeight);
    case 'vmax':
      return (numValue / 100) * Math.max(context.viewportWidth, context.viewportHeight);
    default:
      return numValue;
  }
}

function convertAbsoluteUnits(numValue: number, unit: string): number {
  switch (unit) {
    case 'pt':
      return numValue * UNIT_CONVERSION.PT_TO_PX;
    case 'pc':
      return numValue * UNIT_CONVERSION.PC_TO_PX;
    case 'in':
      return numValue * UNIT_CONVERSION.IN_TO_PX;
    case 'cm':
      return numValue * UNIT_CONVERSION.CM_TO_PX;
    case 'mm':
      return numValue * UNIT_CONVERSION.MM_TO_PX;
    default:
      return numValue;
  }
}

// === REMAINING FUNCTIONS (VALIDATION, OPTIMIZATION, ETC.) ===

function validateProperties(node: NodeData): NodeData {
  const validated = { ...node };
  
  if (validated.color) validated.color = validateColor(validated.color, VALIDATION.COLORS.DEFAULT);
  if (validated.backgroundColor) validated.backgroundColor = validateColor(validated.backgroundColor, VALIDATION.COLORS.BACKGROUND);
  if (validated.borderColor) validated.borderColor = validateColor(validated.borderColor, VALIDATION.COLORS.BORDER);
  if (validated.opacity !== undefined) validated.opacity = validateOpacity(validated.opacity);
  if (validated.display) validated.display = validateDisplay(validated.display);
  if (validated.borderStyle) validated.borderStyle = validateBorderStyle(validated.borderStyle);
  if (validated.textAlign) validated.textAlign = validateTextAlign(validated.textAlign);
  if (validated.fontWeight) validated.fontWeight = validateFontWeight(validated.fontWeight);
  
  validateDimensions(validated);
  
  if (validated.children) {
    validated.children = validated.children.map(child => validateProperties(child));
  }
  
  return validated;
}

function validateDimensions(node: NodeData): void {
  if (typeof node.width === 'number' && node.width < 0) {
    console.warn(`Negative width ${node.width}, using ${DIMENSIONS.DEFAULT_WIDTH}`);
    node.width = DIMENSIONS.DEFAULT_WIDTH;
  }
  if (typeof node.height === 'number' && node.height < 0) {
    console.warn(`Negative height ${node.height}, using ${DIMENSIONS.DEFAULT_HEIGHT}`);
    node.height = DIMENSIONS.DEFAULT_HEIGHT;
  }
  if (typeof node.borderWidth === 'number' && node.borderWidth < 0) {
    console.warn(`Negative border width ${node.borderWidth}, using 0`);
    node.borderWidth = 0;
  }
  if (typeof node.borderRadius === 'number' && node.borderRadius < 0) {
    console.warn(`Negative border radius ${node.borderRadius}, using 0`);
    node.borderRadius = 0;
  }
}

function validateBounds(node: NodeData): NodeData {
  const validated = { ...node };
  
  if (typeof validated.width === 'number') {
    if (validated.width < 0 || validated.width > BOUNDS.MAX_DIMENSION) {
      console.warn(`Width ${validated.width} out of bounds, using ${DIMENSIONS.DEFAULT_WIDTH}`);
      validated.width = DIMENSIONS.DEFAULT_WIDTH;
    }
  }
  
  if (typeof validated.height === 'number') {
    if (validated.height < 0 || validated.height > BOUNDS.MAX_DIMENSION) {
      console.warn(`Height ${validated.height} out of bounds, using ${DIMENSIONS.DEFAULT_HEIGHT}`);
      validated.height = DIMENSIONS.DEFAULT_HEIGHT;
    }
  }
  
  validatePositionBounds(validated);
  validateFontSizeBounds(validated);
  
  if (validated.children) {
    validated.children = validated.children.map(child => validateBounds(child));
  }
  
  return validated;
}

function validatePositionBounds(node: NodeData): void {
  if (typeof node.x === 'number') {
    if (node.x < BOUNDS.MIN_POSITION || node.x > BOUNDS.MAX_POSITION) {
      console.warn(`X position ${node.x} out of bounds, using ${DIMENSIONS.DEFAULT_POSITION}`);
      node.x = DIMENSIONS.DEFAULT_POSITION;
    }
  }
  
  if (typeof node.y === 'number') {
    if (node.y < BOUNDS.MIN_POSITION || node.y > BOUNDS.MAX_POSITION) {
      console.warn(`Y position ${node.y} out of bounds, using ${DIMENSIONS.DEFAULT_POSITION}`);
      node.y = DIMENSIONS.DEFAULT_POSITION;
    }
  }
}

function validateFontSizeBounds(node: NodeData): void {
  if (typeof node.fontSize === 'number') {
    if (node.fontSize < BOUNDS.MIN_FONT_SIZE || node.fontSize > BOUNDS.MAX_FONT_SIZE) {
      console.warn(`Font size ${node.fontSize} out of bounds, using 16`);
      node.fontSize = 16;
    }
  }
}

function resolveLayoutConflicts(node: NodeData): NodeData {
  const resolved = { ...node };
  
  if (resolved.display === 'flex' && resolved.float) delete resolved.float;
  if (resolved.position === 'relative' && !hasPositionOffsets(resolved)) resolved.position = 'static';

  
  if (resolved.children) {
    resolved.children = resolved.children.map(child => resolveLayoutConflicts(child));
  }
  
  return resolved;
}

function normalizePositioning(node: NodeData): NodeData {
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

function handleOverflow(node: NodeData): NodeData {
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

// === OPTIMIZATION FUNCTIONS ===

function collapseMargins(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    if (node.children) {
      node.children = node.children.map(child => collapseMargins(child));
    }
    return node;
  }
  
  const processedChildren = [...node.children];
  
  for (let i = 0; i < processedChildren.length - 1; i++) {
    const current = processedChildren[i];
    const next = processedChildren[i + 1];
    
    if (current.margin && next.margin) {
      const currentBottom = toNumber(current.margin.bottom);
      const nextTop = toNumber(next.margin.top);
      
      if (currentBottom > 0 && nextTop > 0) {
        const collapsedMargin = Math.max(currentBottom, nextTop);
        
        if (currentBottom >= nextTop) {
          current.margin.bottom = collapsedMargin;
          next.margin.top = 0;
        } else {
          current.margin.bottom = 0;
          next.margin.top = collapsedMargin;
        }
      }
    }
  }
  
  processedChildren.forEach(child => collapseMargins(child));
  
  return { ...node, children: processedChildren };
}

function mergeAdjacentTextNodes(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    if (node.children) {
      node.children = node.children.map(child => mergeAdjacentTextNodes(child));
    }
    return node;
  }
  
  const mergedChildren: NodeData[] = [];
  let i = 0;
  
  while (i < node.children.length) {
    const current = node.children[i];
    
    if (isTextNode(current)) {
      const mergeGroup = [current];
      let j = i + 1;
      
      while (j < node.children.length && canMergeTextNodes(current, node.children[j])) {
        mergeGroup.push(node.children[j]);
        j++;
      }
      
      if (mergeGroup.length > 1) {
        const mergedNode = createMergedTextNode(mergeGroup);
        mergedChildren.push(mergeAdjacentTextNodes(mergedNode));
      } else {
        mergedChildren.push(mergeAdjacentTextNodes(current));
      }
      
      i = j;
    } else {
      mergedChildren.push(mergeAdjacentTextNodes(current));
      i++;
    }
  }
  
  return { ...node, children: mergedChildren };
}

function processPseudoElements(node: NodeData): NodeData {
  const processed = { ...node };
  
  if (processed.pseudoElements && processed.pseudoElements.length > 0) {
    const pseudoChildren: NodeData[] = [];
    
    const beforeElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_BEFORE');
    beforeElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    if (processed.children) {
      pseudoChildren.push(...processed.children);
    }
    
    const afterElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_AFTER');
    afterElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    processed.children = pseudoChildren;
    delete processed.pseudoElements;
  }
  
  if (processed.children) {
    processed.children = processed.children.map(child => processPseudoElements(child));
  }
  
  return processed;
}

function optimizeImages(node: NodeData): NodeData {
  const processed = { ...node };
  
  if (processed.imageData) {
    processed.type = 'IMAGE_RECTANGLE';
    processed.imageSrc = processed.imageData.src;
    processed.imageAlt = processed.imageData.alt;
    processed.imagePlaceholderColor = PLACEHOLDER_COLORS.IMAGE;
    delete processed.imageData;
  }
  
  if (processed.backgroundImage && processed.backgroundImage.includes('url(')) {
    const urlMatch = processed.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
    if (urlMatch) {
      processed.backgroundImageSrc = urlMatch[1];
      processed.backgroundImagePlaceholderColor = PLACEHOLDER_COLORS.BACKGROUND_IMAGE;
      if (!processed.type || processed.type === 'DIV') {
        processed.type = 'BACKGROUND_IMAGE';
      }
    }
  }
  
  if (processed.type === 'SVG') {
    if (isTransparent(processed.backgroundColor || '')) {
      processed.backgroundColor = PLACEHOLDER_COLORS.SVG;
      processed.figmaPlaceholder = true;
    }
  }
  
  if (processed.children) {
    processed.children = processed.children.map(child => optimizeImages(child));
  }
  
  return processed;
}

function normalizeNode(node: NodeData): NodeData {
  let normalizedNode = { ...node };
  
  const margin = node.margin;
  const hasMargin = margin && (margin.top || margin.right || margin.bottom || margin.left);
  
  if (hasMargin) {
    const nodeWithoutMargin = {
      ...normalizedNode,
      x: 0,
      y: 0
    };
    
    delete nodeWithoutMargin.margin;
    
    if (nodeWithoutMargin.children) {
      nodeWithoutMargin.children = nodeWithoutMargin.children.map(child => normalizeNode(child));
    }
    
    const wrapper: NodeData = {
      type: `${node.type || 'DIV'}_WRAPPER`,
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
      backgroundColor: 'rgba(0, 0, 0, 0)',
      display: 'block',
      padding: margin,
      parentDisplay: node.parentDisplay,
      widthCSS: node.widthCSS,
      heightCSS: node.heightCSS,
      flexGrow: node.flexGrow,
      flexShrink: node.flexShrink,
      children: [nodeWithoutMargin]
    };
    
    const layoutConfig = calculateFigmaLayoutConfig(wrapper);
    wrapper.figmaLayoutMode = layoutConfig.layoutMode;
    wrapper.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
    wrapper.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
    wrapper.figmaLayoutWrap = layoutConfig.layoutWrap;
    wrapper.figmaItemSpacing = layoutConfig.itemSpacing;
    wrapper.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
    
    return wrapper;
  }
  
  if (normalizedNode.children) {
    normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
  }
  
  return normalizedNode;
}

function generateLayerNames(node: NodeData): NodeData {
  const named = { ...node };
  
  if (!named.name) {
    named.name = generateNodeName(named);
  }
  
  if (named.children) {
    named.children = named.children.map(child => generateLayerNames(child));
  }
  
  return named;
}

function optimizeLayout(node: NodeData, isRoot: boolean = false): NodeData {
  if (isRoot) {
    if (node.children) {
      node.children = node.children.map(child => optimizeLayout(child, false));
    }
    return node;
  }
  
  if (node.children) {
    node.children = node.children.map(child => optimizeLayout(child, false));
  }
  
  if (canFlattenNode(node)) {
    const child = node.children![0];
    return {
      ...child,
      x: toNumber(child.x) + toNumber(node.x),
      y: toNumber(child.y) + toNumber(node.y),
      parentDisplay: node.parentDisplay
    };
  }
  
  return node;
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

function isTextNode(node: NodeData): boolean {
  return !!(node.text && node.text.trim());
}

function canMergeTextNodes(node1: NodeData, node2: NodeData): boolean {
  if (!isTextNode(node1) || !isTextNode(node2)) return false;
  if (node1.children?.length || node2.children?.length) return false;
  
  const textProperties = [
    'color', 'fontSize', 'fontFamily', 'fontStyle', 'fontWeight',
    'textAlign', 'lineHeight', 'letterSpacing', 'textDecoration', 'textTransform'
  ] as const;
  
  for (const prop of textProperties) {
    if (node1[prop] !== node2[prop]) return false;
  }
  
  const visualProperties = [
    'backgroundColor', 'borderWidth', 'borderColor', 'borderStyle',
    'borderRadius', 'opacity', 'boxShadow', 'textShadow'
  ] as const;
  
  for (const prop of visualProperties) {
    if (node1[prop] !== node2[prop]) return false;
  }
  
  if (node1.display !== node2.display ||
      node1.position !== node2.position ||
      node1.zIndex !== node2.zIndex) return false;
  
  if (node1.x !== node2.x || node1.y !== node2.y ||
      node1.width !== node2.width || node1.height !== node2.height) return false;
  
  if (!areBoxModelsEqual(node1.padding, node2.padding) ||
      !areBoxModelsEqual(node1.margin, node2.margin)) return false;
  
  return true;
}

function createMergedTextNode(nodes: NodeData[]): NodeData {
  const first = nodes[0];
  const mergedText = nodes.map(node => node.text || '').join('');
  
  return {
    ...first,
    text: mergedText,
    name: generateNodeName({ ...first, text: mergedText })
  };
}

function createPseudoNode(pseudo: any): NodeData {
  return {
    type: pseudo.type,
    text: pseudo.content,
    color: pseudo.color,
    fontSize: pseudo.fontSize,
    fontFamily: pseudo.fontFamily,
    fontWeight: pseudo.fontWeight,
    backgroundColor: pseudo.backgroundColor,
    width: pseudo.width,
    height: pseudo.height,
    display: pseudo.display || 'inline',
    position: pseudo.position || 'static',
    x: 0,
    y: 0
  };
}

function generateNodeName(node: NodeData): string {
  if (node.text) {
    const text = node.text.trim();
    if (text.length > TEXT.TRUNCATION_LENGTH) {
      return text.substring(0, TEXT.TRUNCATION_LENGTH) + '...';
    }
    return text || 'Text';
  }
  
  if (node.display === 'flex') {
    const direction = node.flexDirection === 'column' ? 'Column' : 'Row';
    return `${direction} Container`;
  }

  if (node.display === 'grid') {
    return `Grid Container`;
  }
  
  if (node.type === 'BUTTON') return 'Button';
  if (node.type === 'IMAGE_RECTANGLE') {
    const baseName = node.imageAlt || 'Image';
    return node.imageSrc ? `${baseName} (${node.imageSrc})` : baseName;
  }
  if (node.type === 'SVG') return 'SVG Element';
  if (node.type?.includes('_WRAPPER')) return 'Wrapper';
  if (node.isGridItem) return `Grid Item`;
  if (node.backgroundColor && !isTransparent(node.backgroundColor)) return 'Background';
  if (isPositiveNumber(node.borderWidth)) return 'Border Box';
  
  return node.type || 'Container';
}

function canFlattenNode(node: NodeData): boolean {
  if (!node.children || node.children.length !== 1) return false;
  if (node.parentDisplay === 'flex') return false;
  if (node.display === 'flex') return false;
  if (node.position === 'absolute' || node.position === 'relative') return false;
  if (hasVisualProperties(node)) return false;
  if (node.type?.includes('_WRAPPER')) return false;
  if (node.text) return false;
  
  return true;
}

function hasVisualProperties(node: NodeData): boolean {
  return !!(node.backgroundColor && !isTransparent(node.backgroundColor)) ||
         isPositiveNumber(node.borderWidth) ||
         !!(node.boxShadow) ||
         !!(node.opacity && node.opacity < 1) ||
         isPositiveNumber(node.borderRadius) ||
         !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left)) ||
         !!(node.imageSrc) ||
         !!(node.backgroundImageSrc) ||
         !!(node.svgContent);
}

function areBoxModelsEqual(box1?: BoxModel, box2?: BoxModel): boolean {
  if (!box1 && !box2) return true;
  if (!box1 || !box2) return false;
  
  return box1.top === box2.top &&
         box1.right === box2.right &&
         box1.bottom === box2.bottom &&
         box1.left === box2.left;
}

function isZeroBoxModel(boxModel: BoxModel): boolean {
  return boxModel.top === 0 && 
         boxModel.right === 0 && 
         boxModel.bottom === 0 && 
         boxModel.left === 0;
}

function hasNonZeroPadding(padding?: BoxModel): boolean {
  if (!padding) return false;
  return toNumber(padding.top) > 0 || toNumber(padding.right) > 0 || toNumber(padding.bottom) > 0 || toNumber(padding.left) > 0;
}

// === CSS-TO-FIGMA CONVERSION FUNCTIONS ===

function convertBorderStyleToDashPattern(borderStyle: string, borderWidth: number): number[] | undefined {
  switch (borderStyle.toLowerCase()) {
    case 'dashed':
      return [
        Math.max(DASH_PATTERNS.DASHED.DASH_MULTIPLIER * borderWidth, DASH_PATTERNS.DASHED.MIN_DASH),
        Math.max(DASH_PATTERNS.DASHED.GAP_MULTIPLIER * borderWidth, DASH_PATTERNS.DASHED.MIN_GAP)
      ];
    case 'dotted':
      return [
        Math.max(DASH_PATTERNS.DOTTED.DOT_MULTIPLIER * borderWidth, DASH_PATTERNS.DOTTED.MIN_SIZE),
        Math.max(DASH_PATTERNS.DOTTED.GAP_MULTIPLIER * borderWidth, DASH_PATTERNS.DOTTED.MIN_SIZE)
      ];
    case 'double':
      return [
        Math.max(DASH_PATTERNS.DOUBLE.LINE_MULTIPLIER * borderWidth, DASH_PATTERNS.DOUBLE.MIN_LINE),
        Math.max(DASH_PATTERNS.DOUBLE.LINE_MULTIPLIER * borderWidth, DASH_PATTERNS.DOUBLE.MIN_LINE),
        Math.max(DASH_PATTERNS.DOUBLE.LINE_MULTIPLIER * borderWidth, DASH_PATTERNS.DOUBLE.MIN_LINE),
        Math.max(DASH_PATTERNS.DOUBLE.GAP_MULTIPLIER * borderWidth, DASH_PATTERNS.DOUBLE.MIN_GAP)
      ];
    default:
      return undefined;
  }
}

function convertLineHeightToFigma(lineHeight: string | number, fontSize: number): { value: number; unit: 'PIXELS' | 'PERCENT' } {
  if (typeof lineHeight === 'number') {
    return { value: lineHeight * 100, unit: 'PERCENT' };
  }
  
  const stringValue = String(lineHeight).trim();
  
  if (stringValue.includes('px')) {
    const pixels = parseFloat(stringValue);
    return { value: pixels, unit: 'PIXELS' };
  }
  
  if (stringValue.includes('%')) {
    const percent = parseFloat(stringValue);
    return { value: percent, unit: 'PERCENT' };
  }
  
  if (stringValue.includes('em')) {
    const emValue = parseFloat(stringValue);
    const pixels = emValue * fontSize;
    return { value: pixels, unit: 'PIXELS' };
  }
  
  const numValue = parseFloat(stringValue);
  if (!isNaN(numValue)) {
    return { value: numValue * 100, unit: 'PERCENT' };
  }
  
  return { value: TEXT.DEFAULT_LINE_HEIGHT, unit: 'PERCENT' };
}

function convertTextAlignToFigma(textAlign: string): 'LEFT' | 'CENTER' | 'RIGHT' {
  switch (textAlign.toLowerCase()) {
    case 'left':
    case 'start':
      return 'LEFT';
    case 'center':
      return 'CENTER';
    case 'right':
    case 'end':
      return 'RIGHT';
    default:
      return 'LEFT';
  }
}

function convertTextDecorationToFigma(textDecoration: string): 'UNDERLINE' | 'STRIKETHROUGH' | undefined {
  const decoration = textDecoration.toLowerCase();
  
  if (decoration.includes('underline')) {
    return 'UNDERLINE';
  } else if (decoration.includes('line-through')) {
    return 'STRIKETHROUGH';
  }
  
  return undefined;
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

function calculateFigmaLayoutConfig(node: NodeData): {
  layoutMode: 'VERTICAL' | 'HORIZONTAL' | 'NONE' | 'GRID';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO' | 'FIXED';
  layoutWrap: 'NO_WRAP' | 'WRAP';
  itemSpacing: number;
  counterAxisSpacing: number;
} {
  const display = node.display || 'block';
  
  if (display === 'flex') {
    const flexDirection = node.flexDirection || 'row';
    const layoutMode = flexDirection === 'column' ? 'VERTICAL' : 'HORIZONTAL';
    const layoutWrap = (node.flexWrap === 'wrap' || node.flexWrap === 'wrap-reverse') ? 'WRAP' : 'NO_WRAP';
    const itemSpacing = (typeof node.gap === 'number') ? node.gap : 0;
    const counterAxisSpacing = layoutWrap === 'WRAP' ? itemSpacing : 0;
    
    return {
      layoutMode,
      primaryAxisSizingMode: 'AUTO',
      counterAxisSizingMode: 'AUTO',
      layoutWrap,
      itemSpacing,
      counterAxisSpacing
    };
  } else if (display === 'grid') {
    return {
      layoutMode: 'GRID',
      primaryAxisSizingMode: 'AUTO',
      counterAxisSizingMode: 'AUTO',
      layoutWrap: 'NO_WRAP',
      itemSpacing: node.figmaGridColumnGap || 0,
      counterAxisSpacing: node.figmaGridRowGap || 0
    };
  } else if (display === 'inline-block') {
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
      layoutMode: 'NONE',
      primaryAxisSizingMode: 'AUTO',
      counterAxisSizingMode: 'AUTO',
      layoutWrap: 'NO_WRAP',
      itemSpacing: 0,
      counterAxisSpacing: 0
    };
  } else if (display === 'block') {
    const isInlineBlockWrapper = node.children?.length === 1 && node.children[0].display === 'inline-block';
    
    return {
      layoutMode: 'VERTICAL',
      primaryAxisSizingMode: isInlineBlockWrapper ? 'AUTO' : (node.heightCSS === 'auto') ? 'AUTO' : 'FIXED',
      counterAxisSizingMode: 'AUTO',
      layoutWrap: 'NO_WRAP',
      itemSpacing: 0,
      counterAxisSpacing: 0
    };
  } else {
    return {
      layoutMode: 'NONE',
      primaryAxisSizingMode: 'FIXED',
      counterAxisSizingMode: 'FIXED',
      layoutWrap: 'NO_WRAP',
      itemSpacing: 0,
      counterAxisSpacing: 0
    };
  }
}





function writeDebugOutput(data: NodeData): void {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    console.log('=== PREPROCESSED DATA DEBUG ===');
    console.log(`Timestamp: ${timestamp}`);
    console.log('Copy this JSON to a file for review:');
    console.log(JSON.stringify(data, null, 2));
    console.log('=== END DEBUG DATA ===');
  } catch (error) {
    console.warn('Failed to write debug output:', error);
  }
}