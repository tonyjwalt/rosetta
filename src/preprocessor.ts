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
import { isTransparent, isPositiveNumber, toNumber, validateColor, validateOpacity, validateDisplay, validateBorderStyle, validateTextAlign, validateFontWeight } from './utils';
import type { BoxModel } from './types';
import { PLACEHOLDER_COLORS, DASH_PATTERNS, TEXT, UNIT_CONVERSION, DIMENSIONS, BOUNDS, VALIDATION } from './constants';

/**
 * Detects circular references in the node tree
 * @param node - The root node to check
 * @param visited - Set of visited node references (for internal use)
 * @param path - Current path for error reporting (for internal use)
 * @throws Error if circular reference is detected
 */
function detectCircularReferences(node: NodeData, visited = new Set<NodeData>(), path: string[] = []): void {
  // Check if we've already visited this exact node object
  if (visited.has(node)) {
    const cyclePath = [...path, getNodeIdentifier(node)].join(' -> ');
    throw new Error(`Circular reference detected: ${cyclePath}`);
  }
  
  // Add current node to visited set
  visited.add(node);
  const currentPath = [...path, getNodeIdentifier(node)];
  
  // Recursively check children
  if (node.children) {
    for (const child of node.children) {
      detectCircularReferences(child, visited, currentPath);
    }
  }
  
  // Remove current node from visited set (backtrack)
  visited.delete(node);
}

/**
 * Gets a human-readable identifier for a node for error reporting
 * @param node - The node to identify
 * @returns String identifier for the node
 */
function getNodeIdentifier(node: NodeData): string {
  if (node.name) return `"${node.name}"`;
  if (node.text) return `Text("${node.text.substring(0, 20)}...")`;
  if (node.type) return node.type;
  return 'Unknown';
}

/**
 * Normalizes the root data before processing
 * @param rootData - The raw root node data from JSON
 * @returns Normalized root data ready for processing
 */
export function preprocessData(data: NodeData): NodeData {
  console.log('Starting preprocessing...');
  
  // Step 0: Detect circular references
  detectCircularReferences(data);
  
  // Step 1: Add parent display context
  let processed = addParentDisplayStyle(data);
  
  // Step 2: Remove invisible nodes BEFORE applying defaults
  const prunedResult = pruneInvisibleNodes(processed);
  if (prunedResult === null) {
    // If the root node itself is invisible, return a minimal placeholder
    processed = {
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
  } else {
    processed = prunedResult;
  }
  
  // Step 3: Resolve default values
  processed = resolveDefaults(processed);
  
  // Step 4: Validate CSS properties
  processed = validateProperties(processed);
  
  // Step 5: Validate bounds
  processed = validateBounds(processed);
  
  // Step 6: Convert CSS units to pixels
  processed = convertUnits(processed);
  
  // Step 6: Resolve conflicting layouts
  processed = resolveLayoutConflicts(processed);
  
  // Step 7: Normalize positioning
  processed = normalizePositioning(processed);
  
  // Step 8: Handle overflow
  processed = handleOverflow(processed);
  
  // Step 9: Collapse adjacent margins
  processed = collapseMargins(processed);
  
  // Step 10: Merge adjacent text nodes with identical styling
  processed = mergeAdjacentTextNodes(processed);
  
  // Step 11: Process pseudo-elements
  processed = processPseudoElements(processed);
  
  // Step 12: Optimize image handling
  processed = optimizeImages(processed);
  
  // Step 13: Normalize margins to wrappers
  processed = normalizeNode(processed);
  
  // Step 14: Generate meaningful layer names
  processed = generateLayerNames(processed);
  
  // Step 15: Optimize layout (flatten unnecessary nesting)
  processed = optimizeLayout(processed, true);
  
  // Step 16: Clean up redundant defaults
  processed = cleanupDefaults(processed);
  
  // Debug: Write preprocessed data to file for review
  writeDebugOutput(processed);
  
  console.log('Preprocessing complete');
  return processed;
}

/**
 * Resolves all default values that are currently handled in node-factory
 * @param node - The node to process
 * @returns Node with all default values resolved
 */
function resolveDefaults(node: NodeData): NodeData {
  const resolved = { ...node };
  
  // Display defaults
  if (!resolved.display) {
    resolved.display = 'block';
  }
  
  // Flex direction defaults
  if (resolved.display === 'flex' && !resolved.flexDirection) {
    resolved.flexDirection = 'row';
  }
  
  // Padding defaults - ensure padding object exists
  if (!resolved.padding) {
    resolved.padding = { top: 0, right: 0, bottom: 0, left: 0 };
  }
  
  // Font defaults
  if (!resolved.fontFamily) {
    resolved.fontFamily = 'Inter';
  }
  if (!resolved.fontWeight) {
    resolved.fontWeight = '400';
  }
  if (!resolved.fontSize) {
    resolved.fontSize = 16;
  }
  
  // Text alignment defaults
  if (!resolved.textAlign) {
    resolved.textAlign = 'center';
  }
  
  // Text color defaults
  if (!resolved.color) {
    resolved.color = '#000000';
  }
  
  // Background color defaults for frames and SVGs
  if (!resolved.backgroundColor) {
    if (resolved.type === 'SVG') {
      // SVGs get a placeholder background if transparent (handled in optimizeImages)
      resolved.backgroundColor = 'rgba(0, 0, 0, 0)';
    } else {
      resolved.backgroundColor = 'rgba(0, 0, 0, 0)';
    }
  }
  
  // Border style processing - convert CSS border styles to Figma dash patterns
  if (resolved.borderStyle && isPositiveNumber(resolved.borderWidth)) {
    const dashPattern = convertBorderStyleToDashPattern(resolved.borderStyle, toNumber(resolved.borderWidth));
    if (dashPattern) {
      resolved.dashPattern = dashPattern;
    }
  }
  
  // Button-specific alignment override - buttons always center their content
  if (resolved.type === 'BUTTON') {
    resolved.primaryAxisAlignItems = "CENTER";
    resolved.counterAxisAlignItems = "CENTER";
  }
  
  // Block layout text-align handling - convert text alignment to layout alignment
  if (resolved.display === 'block' && resolved.textAlign === 'center') {
    resolved.counterAxisAlignItems = "CENTER";
  }
  
  // Flex layout property mappings - convert CSS alignment to Figma alignment
  if (resolved.display === 'flex') {
    // Convert justify-content to Figma primary axis alignment
    if (resolved.justifyContent) {
      // If gap is present and justify-content is space-between, prioritize gap
      if (resolved.gap && typeof resolved.gap === 'number' && resolved.gap > 0 && resolved.justifyContent === 'space-between') {
        resolved.primaryAxisAlignItems = 'MIN'; // Use flex-start instead of space-between
      } else {
        resolved.primaryAxisAlignItems = convertJustifyContentToFigma(resolved.justifyContent);
      }
    }
    
    // Convert align-items to Figma counter axis alignment
    if (resolved.alignItems) {
      resolved.counterAxisAlignItems = convertAlignItemsToFigma(resolved.alignItems);
    }
  }
  
  // Layout alignment logic based on display types - determine default alignments
  if (!resolved.primaryAxisAlignItems && !resolved.counterAxisAlignItems) {
    const alignments = getDefaultAlignmentForDisplayType(resolved.display, resolved.parentDisplay);
    if (alignments.primaryAxisAlignItems) {
      resolved.primaryAxisAlignItems = alignments.primaryAxisAlignItems;
    }
    if (alignments.counterAxisAlignItems) {
      resolved.counterAxisAlignItems = alignments.counterAxisAlignItems;
    }
  }
  
  // Auto layout preparation - pre-calculate Figma layout configuration
  const layoutConfig = calculateFigmaLayoutConfig(resolved);
  resolved.figmaLayoutMode = layoutConfig.layoutMode;
  resolved.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
  resolved.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
  resolved.figmaLayoutWrap = layoutConfig.layoutWrap;
  resolved.figmaItemSpacing = layoutConfig.itemSpacing;
  resolved.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
  
  // Flex container margin handling - flag for special processing
  if (resolved.display === 'flex' && resolved.margin) {
    resolved.flexContainerWithMargin = true;
  }
  
  // Font fallback chain processing - parse CSS font-family string
  if (resolved.fontFamily) {
    resolved.fontFallbackChain = parseFontFallbackChain(resolved.fontFamily);
  }
  
  // Text alignment CSS-to-Figma conversion
  if (resolved.textAlign) {
    resolved.textAlignFigma = convertTextAlignToFigma(resolved.textAlign);
  }
  
  // Text decoration CSS-to-Figma conversion
  if (resolved.textDecoration) {
    const figmaDecoration = convertTextDecorationToFigma(resolved.textDecoration);
    if (figmaDecoration) {
      resolved.textDecorationFigma = figmaDecoration;
    }
  }
  
  // Dimension fallbacks - ensure all nodes have valid dimensions
  if (resolved.width === undefined || resolved.width === null) {
    resolved.width = DIMENSIONS.DEFAULT_WIDTH;
  }
  if (resolved.height === undefined || resolved.height === null) {
    resolved.height = DIMENSIONS.DEFAULT_HEIGHT;
  }
  
  // Position fallbacks
  if (resolved.x === undefined || resolved.x === null) {
    resolved.x = DIMENSIONS.DEFAULT_POSITION;
  }
  if (resolved.y === undefined || resolved.y === null) {
    resolved.y = DIMENSIONS.DEFAULT_POSITION;
  }
  
  // Border radius fallback
  if (resolved.borderRadius === undefined || resolved.borderRadius === null) {
    resolved.borderRadius = DIMENSIONS.DEFAULT_BORDER_RADIUS;
  }
  
  // Gap conversion and fallback for flex containers
  if (resolved.display === 'flex') {
    resolved.gap = toNumber(resolved.gap) || DIMENSIONS.DEFAULT_GAP;
  }
  
  // Note: Name generation is handled by generateLayerNames step
  
  // Recursively process children
  if (resolved.children) {
    resolved.children = resolved.children.map(child => resolveDefaults(child));
  }
  
  return resolved;
}

/**
 * Validates CSS property values and applies fallbacks for invalid values
 * @param node - The node to validate
 * @returns Node with validated CSS properties
 */
function validateProperties(node: NodeData): NodeData {
  const validated = { ...node };
  
  // Validate colors
  if (validated.color) {
    validated.color = validateColor(validated.color, VALIDATION.COLORS.DEFAULT);
  }
  if (validated.backgroundColor) {
    validated.backgroundColor = validateColor(validated.backgroundColor, VALIDATION.COLORS.BACKGROUND);
  }
  if (validated.borderColor) {
    validated.borderColor = validateColor(validated.borderColor, VALIDATION.COLORS.BORDER);
  }
  
  // Validate opacity
  if (validated.opacity !== undefined) {
    validated.opacity = validateOpacity(validated.opacity);
  }
  
  // Validate display
  if (validated.display) {
    validated.display = validateDisplay(validated.display);
  }
  
  // Validate border style
  if (validated.borderStyle) {
    validated.borderStyle = validateBorderStyle(validated.borderStyle);
  }
  
  // Validate text alignment
  if (validated.textAlign) {
    validated.textAlign = validateTextAlign(validated.textAlign);
  }
  
  // Validate font weight
  if (validated.fontWeight) {
    validated.fontWeight = validateFontWeight(validated.fontWeight);
  }
  
  // Validate dimensions - ensure non-negative and use proper fallbacks
  if (typeof validated.width === 'number' && validated.width < 0) {
    console.warn(`Negative width ${validated.width}, using ${DIMENSIONS.DEFAULT_WIDTH}`);
    validated.width = DIMENSIONS.DEFAULT_WIDTH;
  }
  if (typeof validated.height === 'number' && validated.height < 0) {
    console.warn(`Negative height ${validated.height}, using ${DIMENSIONS.DEFAULT_HEIGHT}`);
    validated.height = DIMENSIONS.DEFAULT_HEIGHT;
  }
  
  // Validate border width - ensure non-negative
  if (typeof validated.borderWidth === 'number' && validated.borderWidth < 0) {
    console.warn(`Negative border width ${validated.borderWidth}, using 0`);
    validated.borderWidth = 0;
  }
  
  // Validate border radius - ensure non-negative
  if (typeof validated.borderRadius === 'number' && validated.borderRadius < 0) {
    console.warn(`Negative border radius ${validated.borderRadius}, using 0`);
    validated.borderRadius = 0;
  }
  
  // Recursively validate children
  if (validated.children) {
    validated.children = validated.children.map(child => validateProperties(child));
  }
  
  return validated;
}

/**
 * Validates and corrects bounds for dimensions and positions
 * @param node - The node to validate
 * @returns Node with bounds-corrected values
 */
function validateBounds(node: NodeData): NodeData {
  const validated = { ...node };
  
  // Validate dimensions - allow zero but catch negative or extremely large values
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
  
  // Validate positions
  if (typeof validated.x === 'number') {
    if (validated.x < BOUNDS.MIN_POSITION || validated.x > BOUNDS.MAX_POSITION) {
      console.warn(`X position ${validated.x} out of bounds, using ${DIMENSIONS.DEFAULT_POSITION}`);
      validated.x = DIMENSIONS.DEFAULT_POSITION;
    }
  }
  
  if (typeof validated.y === 'number') {
    if (validated.y < BOUNDS.MIN_POSITION || validated.y > BOUNDS.MAX_POSITION) {
      console.warn(`Y position ${validated.y} out of bounds, using ${DIMENSIONS.DEFAULT_POSITION}`);
      validated.y = DIMENSIONS.DEFAULT_POSITION;
    }
  }
  
  // Validate font size
  if (typeof validated.fontSize === 'number') {
    if (validated.fontSize < BOUNDS.MIN_FONT_SIZE || validated.fontSize > BOUNDS.MAX_FONT_SIZE) {
      console.warn(`Font size ${validated.fontSize} out of bounds, using 16`);
      validated.fontSize = 16;
    }
  }
  
  // Recursively validate children
  if (validated.children) {
    validated.children = validated.children.map(child => validateBounds(child));
  }
  
  return validated;
}

/**
 * Resolves conflicting layout systems to ensure Figma compatibility
 * @param node - The node to process
 * @returns Node with resolved layout conflicts
 */
function resolveLayoutConflicts(node: NodeData): NodeData {
  const resolved = { ...node };
  
  // Resolve flex vs float conflicts - flex wins
  if (resolved.display === 'flex' && resolved.float) {
    delete resolved.float;
  }
  
  // Normalize positioning - relative with no offsets becomes static
  if (resolved.position === 'relative' && !hasPositionOffsets(resolved)) {
    resolved.position = 'static';
  }
  
  // Convert inline-block to block for Figma compatibility
  if (resolved.display === 'inline-block') {
    resolved.display = 'block';
  }
  
  // Recursively process children
  if (resolved.children) {
    resolved.children = resolved.children.map(child => resolveLayoutConflicts(child));
  }
  
  return resolved;
}

/**
 * Checks if a node has position offsets (top, right, bottom, left)
 * @param node - The node to check
 * @returns True if node has any position offsets
 */
function hasPositionOffsets(node: NodeData): boolean {
  return !!(node.top || node.right || node.bottom || node.left);
}

/**
 * Normalizes positioning by converting relative with no offsets to static
 * @param node - The node to process
 * @returns Node with normalized positioning
 */
function normalizePositioning(node: NodeData): NodeData {
  const normalized = { ...node };
  
  // Convert relative positioning with no offsets to static
  if (normalized.position === 'relative' && !hasPositionOffsets(normalized)) {
    normalized.position = 'static';
  }
  
  // Recursively process children
  if (normalized.children) {
    normalized.children = normalized.children.map(child => normalizePositioning(child));
  }
  
  return normalized;
}

/**
 * Handles overflow by converting overflow: hidden to clipping
 * @param node - The node to process
 * @returns Node with overflow handling applied
 */
function handleOverflow(node: NodeData): NodeData {
  const processed = { ...node };
  
  // Convert overflow: hidden to clipping for Figma
  if (processed.overflow === 'hidden') {
    processed.clipsContent = true;
    delete processed.overflow; // Remove CSS property
  }
  
  // Recursively process children
  if (processed.children) {
    processed.children = processed.children.map(child => handleOverflow(child));
  }
  
  return processed;
}

/**
 * Generates meaningful layer names based on node properties and content
 * @param node - The node to process
 * @returns Node with generated layer name
 */
function generateLayerNames(node: NodeData): NodeData {
  const named = { ...node };
  
  // Generate name based on content and properties
  if (!named.name) {
    named.name = generateNodeName(named);
  }
  
  // Recursively process children
  if (named.children) {
    named.children = named.children.map(child => generateLayerNames(child));
  }
  
  return named;
}

/**
 * Generates a meaningful name for a node based on its properties
 * @param node - The node to name
 * @returns Generated name string
 */
function generateNodeName(node: NodeData): string {
  // Text nodes - use truncated text content
  if (node.text) {
    const text = node.text.trim();
    if (text.length > TEXT.TRUNCATION_LENGTH) {
      return text.substring(0, TEXT.TRUNCATION_LENGTH) + '...';
    }
    return text || 'Text';
  }
  
  // Flex containers first (before button check)
  if (node.display === 'flex') {
    const direction = node.flexDirection === 'column' ? 'Column' : 'Row';
    return `${direction} Container`;
  }
  
  // Button-like elements (actual BUTTON type or has button characteristics)
  if (node.type === 'BUTTON') {
    return 'Button';
  }
  
  // Image nodes
  if (node.type === 'IMAGE_RECTANGLE') {
    const baseName = node.imageAlt || 'Image';
    return node.imageSrc ? `${baseName} (${node.imageSrc})` : baseName;
  }
  
  // SVG nodes
  if (node.type === 'SVG') {
    return 'SVG Element';
  }
  
  // Wrapper nodes
  if (node.type?.includes('_WRAPPER')) {
    return 'Wrapper';
  }
  
  // Nodes with background
  if (node.backgroundColor && !isTransparent(node.backgroundColor)) {
    return 'Background';
  }
  
  // Nodes with borders
  if (isPositiveNumber(node.borderWidth)) {
    return 'Border Box';
  }
  
  // Default based on HTML type or generic
  return node.type || 'Container';
}

/**
 * Converts CSS units to pixels for consistent Figma rendering
 * @param node - The node to process
 * @param viewportWidth - Viewport width for vw calculations (default: 1920)
 * @param viewportHeight - Viewport height for vh calculations (default: 1080)
 * @param baseFontSize - Base font size for rem calculations (default: 16)
 * @returns Node with units converted to pixels
 */
function convertUnits(node: NodeData, viewportWidth: number = 1920, viewportHeight: number = 1080, baseFontSize: number = 16, parentWidth?: number, parentHeight?: number): NodeData {
  const converted = { ...node };
  
  // Convert dimensional properties
  converted.width = convertToPixels(node.width, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'width', parentWidth, parentHeight);
  converted.height = convertToPixels(node.height, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'height', parentWidth, parentHeight);
  converted.x = convertToPixels(node.x, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'width', parentWidth, parentHeight);
  converted.y = convertToPixels(node.y, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'height', parentWidth, parentHeight);
  
  // Convert font size
  if (node.fontSize) {
    converted.fontSize = convertToPixels(node.fontSize, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
  }
  
  // Convert letter spacing
  if (node.letterSpacing) {
    converted.letterSpacing = convertToPixels(node.letterSpacing, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
  }
  
  // Ensure all numeric values are converted to numbers
  converted.fontSize = toNumber(converted.fontSize);
  converted.letterSpacing = toNumber(converted.letterSpacing);
  converted.borderWidth = toNumber(converted.borderWidth);
  converted.borderRadius = toNumber(converted.borderRadius);
  
  // Convert line height - handle all unit types and convert to Figma format
  if (node.lineHeight && node.lineHeight !== 'normal') {
    const fontSize = typeof node.fontSize === 'number' ? node.fontSize : (typeof node.fontSize === 'string' ? parseFloat(node.fontSize) : 16);
    converted.lineHeightFigma = convertLineHeightToFigma(node.lineHeight, fontSize);
  }
  
  // Convert border properties
  if (node.borderWidth) {
    converted.borderWidth = convertToPixels(node.borderWidth, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
  }
  if (node.borderRadius) {
    converted.borderRadius = convertToPixels(node.borderRadius, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
  }
  
  // Convert padding
  if (node.padding) {
    converted.padding = {
      top: toNumber(convertToPixels(node.padding.top, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      right: toNumber(convertToPixels(node.padding.right, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      bottom: toNumber(convertToPixels(node.padding.bottom, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      left: toNumber(convertToPixels(node.padding.left, viewportWidth, viewportHeight, baseFontSize, node.fontSize))
    };
  }
  
  // Convert margin
  if (node.margin) {
    converted.margin = {
      top: toNumber(convertToPixels(node.margin.top, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      right: toNumber(convertToPixels(node.margin.right, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      bottom: toNumber(convertToPixels(node.margin.bottom, viewportWidth, viewportHeight, baseFontSize, node.fontSize)),
      left: toNumber(convertToPixels(node.margin.left, viewportWidth, viewportHeight, baseFontSize, node.fontSize))
    };
  }
  
  // Recursively convert children
  if (node.children) {
    converted.children = node.children.map(child => 
      convertUnits(child, viewportWidth, viewportHeight, baseFontSize, toNumber(converted.width), toNumber(converted.height))
    );
  }
  
  // Ensure all dimensional values are numbers after conversion
  converted.width = toNumber(converted.width);
  converted.height = toNumber(converted.height);
  converted.x = toNumber(converted.x);
  converted.y = toNumber(converted.y);
  
  return converted;
}

/**
 * Converts a CSS value to pixels
 * @param value - The value to convert (number or string with units)
 * @param viewportWidth - Viewport width for vw calculations
 * @param viewportHeight - Viewport height for vh calculations
 * @param baseFontSize - Base font size for rem calculations
 * @param elementFontSize - Element font size for em calculations
 * @returns Value in pixels
 */
function convertToPixels(
  value: number | string | undefined,
  viewportWidth: number,
  viewportHeight: number,
  baseFontSize: number,
  elementFontSize?: number | string,
  property?: 'width' | 'height',
  parentWidth?: number,
  parentHeight?: number
): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  
  const stringValue = String(value).trim();
  if (!stringValue) return 0;
  
  // Extract number and unit
  const match = stringValue.match(/^([+-]?\d*\.?\d+)(.*)$/);
  if (!match) return 0;
  
  const numValue = parseFloat(match[1]);
  const unit = match[2].trim().toLowerCase();
  
  if (!unit || unit === 'px') return numValue;
  
  switch (unit) {
    case '%':
      // Use parent context for percentages, fallback to viewport
      if (property === 'width' && parentWidth !== undefined) {
        return (numValue / 100) * parentWidth;
      } else if (property === 'height' && parentHeight !== undefined) {
        return (numValue / 100) * parentHeight;
      } else {
        // Fallback to viewport width for root elements or when parent context unavailable
        return (numValue / 100) * viewportWidth;
      }
    case 'em':
      const elementSize = typeof elementFontSize === 'string' 
        ? convertToPixels(elementFontSize, viewportWidth, viewportHeight, baseFontSize)
        : (elementFontSize || baseFontSize);
      return numValue * elementSize;
    case 'rem':
      return numValue * baseFontSize;
    case 'vw':
      return (numValue / 100) * viewportWidth;
    case 'vh':
      return (numValue / 100) * viewportHeight;
    case 'vmin':
      return (numValue / 100) * Math.min(viewportWidth, viewportHeight);
    case 'vmax':
      return (numValue / 100) * Math.max(viewportWidth, viewportHeight);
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
      return numValue; // Fallback to numeric value
  }
}

/**
 * Adds parent display style to each node
 * @param node - The node to process
 * @param parentDisplay - The parent's display style
 * @returns Node with parentDisplay field added
 */
function addParentDisplayStyle(node: NodeData, parentDisplay?: string): NodeData {
  const nodeWithParent = { ...node, parentDisplay };
  
  if (node.children) {
    nodeWithParent.children = node.children.map(child => 
      addParentDisplayStyle(child, node.display || 'block')
    );
  }
  
  return nodeWithParent;
}

/**
 * Optimizes layout by flattening unnecessary nesting
 * @param node - The node to optimize
 * @returns Optimized node with flattened structure
 */
function optimizeLayout(node: NodeData, isRoot: boolean = false): NodeData {
  // Don't flatten the root node
  if (isRoot) {
    // Only recursively optimize children for root
    if (node.children) {
      node.children = node.children.map(child => optimizeLayout(child, false));
    }
    return node;
  }
  
  // First, recursively optimize children
  if (node.children) {
    node.children = node.children.map(child => optimizeLayout(child, false));
  }
  
  // Check if this node can be flattened
  if (canFlattenNode(node)) {
    const child = node.children![0];
    // Merge parent properties into child where appropriate
    return {
      ...child,
      x: toNumber(child.x) + toNumber(node.x),
      y: toNumber(child.y) + toNumber(node.y),
      parentDisplay: node.parentDisplay // Preserve parent context
    };
  }
  
  return node;
}

/**
 * Determines if a node can be safely flattened
 * @param node - The node to check
 * @returns True if node can be flattened
 */
function canFlattenNode(node: NodeData): boolean {

  // Must have exactly one child
  if (!node.children || node.children.length !== 1) {
    return false;
  }
  
  // Don't flatten if parent is flex (this node is a flex item)
  if (node.parentDisplay === 'flex') return false;
  
  // Don't flatten if node creates layout context
  if (node.display === 'flex') return false;
  
  // Don't flatten if has positioning
  if (node.position === 'absolute' || node.position === 'relative') return false;
  
  // Don't flatten if has visual properties
  if (hasVisualProperties(node)) return false;
  
  // Don't flatten wrapper nodes (they handle margins)
  if (node.type?.includes('_WRAPPER')) return false;
  
  // Don't flatten if node has text content
  if (node.text) return false;
  
  return true;
}

/**
 * Checks if a node has visual properties that make it meaningful
 * @param node - The node to check
 * @returns True if node has visual properties
 */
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

/**
 * Removes invisible nodes that don't contribute to the layout
 * @param node - The node to process
 * @returns Node with invisible children removed, or null if node should be removed
 */
function pruneInvisibleNodes(node: NodeData): NodeData | null {
  // First, recursively process children and filter out invisible ones
  if (node.children) {
    const processedChildren = node.children
      .map(child => pruneInvisibleNodes(child))
      .filter((child): child is NodeData => child !== null);
    
    node = { ...node, children: processedChildren };
  }
  
  // Check if this node is invisible after processing children
  const isInvisible = (
    (node.width === 0 && node.height === 0) &&
    isTransparent(node.backgroundColor || '') &&
    (!node.borderWidth || node.borderWidth === 0) &&
    (!node.children || node.children.length === 0) &&
    !node.text &&
    !hasLayoutImpact(node)
  );
  
  // If this node is invisible, return null (will be filtered out)
  if (isInvisible) {
    return null;
  }
  
  return node;
}

/**
 * Checks if a node has properties that impact layout
 * @param node - The node to check
 * @returns True if node affects layout
 */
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
 * Merges adjacent text nodes with identical styling to reduce layer count
 * @param node - The node to process
 * @returns Node with adjacent text nodes merged
 */
function mergeAdjacentTextNodes(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    // Recursively process children
    if (node.children) {
      node.children = node.children.map(child => mergeAdjacentTextNodes(child));
    }
    return node;
  }
  
  const mergedChildren: NodeData[] = [];
  let i = 0;
  
  while (i < node.children.length) {
    const current = node.children[i];
    
    // Check if current node is a text node that can be merged
    if (isTextNode(current)) {
      const mergeGroup = [current];
      let j = i + 1;
      
      // Find consecutive text nodes with identical styling
      while (j < node.children.length && canMergeTextNodes(current, node.children[j])) {
        mergeGroup.push(node.children[j]);
        j++;
      }
      
      // If we found nodes to merge, create merged node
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

/**
 * Checks if a node is a text node (has text content)
 * @param node - The node to check
 * @returns True if node is a text node
 */
function isTextNode(node: NodeData): boolean {
  return !!(node.text && node.text.trim());
}

/**
 * Checks if two text nodes can be safely merged
 * @param node1 - First text node
 * @param node2 - Second text node
 * @returns True if nodes can be merged
 */
function canMergeTextNodes(node1: NodeData, node2: NodeData): boolean {
  // Both must be text nodes
  if (!isTextNode(node1) || !isTextNode(node2)) {
    return false;
  }
  
  // Must have no children
  if (node1.children?.length || node2.children?.length) {
    return false;
  }
  
  // Compare all text styling properties
  const textProperties = [
    'color', 'fontSize', 'fontFamily', 'fontStyle', 'fontWeight',
    'textAlign', 'lineHeight', 'letterSpacing', 'textDecoration', 'textTransform'
  ] as const;
  
  for (const prop of textProperties) {
    if (node1[prop] !== node2[prop]) {
      return false;
    }
  }
  
  // Compare visual properties that affect text rendering
  const visualProperties = [
    'backgroundColor', 'borderWidth', 'borderColor', 'borderStyle',
    'borderRadius', 'opacity', 'boxShadow', 'textShadow'
  ] as const;
  
  for (const prop of visualProperties) {
    if (node1[prop] !== node2[prop]) {
      return false;
    }
  }
  
  // Compare layout properties
  if (node1.display !== node2.display ||
      node1.position !== node2.position ||
      node1.zIndex !== node2.zIndex) {
    return false;
  }
  
  // Compare positioning - nodes with different positions shouldn't merge
  if (node1.x !== node2.x || node1.y !== node2.y ||
      node1.width !== node2.width || node1.height !== node2.height) {
    return false;
  }
  
  // Compare box model (padding/margin)
  if (!areBoxModelsEqual(node1.padding, node2.padding) ||
      !areBoxModelsEqual(node1.margin, node2.margin)) {
    return false;
  }
  
  return true;
}

/**
 * Compares two box models for equality
 * @param box1 - First box model
 * @param box2 - Second box model
 * @returns True if box models are equal
 */
function areBoxModelsEqual(box1?: BoxModel, box2?: BoxModel): boolean {
  if (!box1 && !box2) return true;
  if (!box1 || !box2) return false;
  
  return box1.top === box2.top &&
         box1.right === box2.right &&
         box1.bottom === box2.bottom &&
         box1.left === box2.left;
}

/**
 * Creates a merged text node from multiple text nodes
 * @param nodes - Array of text nodes to merge
 * @returns Single merged text node
 */
function createMergedTextNode(nodes: NodeData[]): NodeData {
  const first = nodes[0];
  const mergedText = nodes.map(node => node.text || '').join('');
  
  return {
    ...first,
    text: mergedText,
    name: generateNodeName({ ...first, text: mergedText })
  };
}

/**
 * Processes pseudo-elements by converting them to actual child nodes
 * @param node - The node to process
 * @returns Node with pseudo-elements converted to children
 */
function processPseudoElements(node: NodeData): NodeData {
  const processed = { ...node };
  
  if (processed.pseudoElements && processed.pseudoElements.length > 0) {
    const pseudoChildren: NodeData[] = [];
    
    // Process ::before elements (add at beginning)
    const beforeElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_BEFORE');
    beforeElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    // Add existing children
    if (processed.children) {
      pseudoChildren.push(...processed.children);
    }
    
    // Process ::after elements (add at end)
    const afterElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_AFTER');
    afterElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    processed.children = pseudoChildren;
    delete processed.pseudoElements;
  }
  
  // Recursively process children
  if (processed.children) {
    processed.children = processed.children.map(child => processPseudoElements(child));
  }
  
  return processed;
}

/**
 * Creates a node from a pseudo-element
 * @param pseudo - The pseudo-element data
 * @returns NodeData representing the pseudo-element
 */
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

/**
 * Optimizes image handling by converting images to Figma-compatible formats
 * @param node - The node to process
 * @returns Node with optimized image handling
 */
function optimizeImages(node: NodeData): NodeData {
  const processed = { ...node };
  
  // Handle IMG elements - convert to rectangle with image fill
  if (processed.imageData) {
    processed.type = 'IMAGE_RECTANGLE';
    // Keep image metadata for Figma processing
    processed.imageSrc = processed.imageData.src;
    processed.imageAlt = processed.imageData.alt;
    // Set placeholder background color for images
    processed.imagePlaceholderColor = PLACEHOLDER_COLORS.IMAGE;
    // Remove original imageData after extraction
    delete processed.imageData;
  }
  
  // Handle background images - mark for special processing
  if (processed.backgroundImage && processed.backgroundImage.includes('url(')) {
    const urlMatch = processed.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
    if (urlMatch) {
      processed.backgroundImageSrc = urlMatch[1];
      // Set placeholder background color for background images
      processed.backgroundImagePlaceholderColor = PLACEHOLDER_COLORS.BACKGROUND_IMAGE;
      // Only change type if it's not already set to something specific
      if (!processed.type || processed.type === 'DIV') {
        processed.type = 'BACKGROUND_IMAGE';
      }
    }
  }
  
  // Handle SVG elements - just ensure visible background for Figma
  if (processed.type === 'SVG') {
    if (isTransparent(processed.backgroundColor || '')) {
      processed.backgroundColor = PLACEHOLDER_COLORS.SVG;
      processed.figmaPlaceholder = true; // Mark as placeholder for reference
    }
  }
  
  // Recursively process children
  if (processed.children) {
    processed.children = processed.children.map(child => optimizeImages(child));
  }
  
  return processed;
}

/**
 * Handles margin collapse between adjacent elements
 * @param node - The node to process for margin collapse
 * @returns Node with collapsed margins
 */
function collapseMargins(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    // Recursively process children
    if (node.children) {
      node.children = node.children.map(child => collapseMargins(child));
    }
    return node;
  }
  
  const processedChildren = [...node.children];
  
  // Process adjacent pairs for vertical margin collapse
  for (let i = 0; i < processedChildren.length - 1; i++) {
    const current = processedChildren[i];
    const next = processedChildren[i + 1];
    
    if (current.margin && next.margin) {
      const currentBottom = toNumber(current.margin.bottom);
      const nextTop = toNumber(next.margin.top);
      
      if (currentBottom > 0 && nextTop > 0) {
        // Collapse margins - use larger value
        const collapsedMargin = Math.max(currentBottom, nextTop);
        
        // Set the larger margin and zero out the smaller one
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
  
  // Recursively process children
  processedChildren.forEach(child => collapseMargins(child));
  
  return { ...node, children: processedChildren };
}

/**
 * Recursively normalizes a node and its children
 * @param node - The node to normalize
 * @returns Normalized node
 */
function normalizeNode(node: NodeData): NodeData {
  let normalizedNode = { ...node };
  
  // Check if node has margins that need to be wrapped
  const margin = node.margin;
  const hasMargin = margin && (margin.top || margin.right || margin.bottom || margin.left);
  
  if (hasMargin) {
    // Remove margin from original node and adjust positioning first
    const nodeWithoutMargin = {
      ...normalizedNode,
      x: 0, // Reset position since it's now relative to wrapper
      y: 0
      // Keep original sizing behavior - don't force fill
    };
    
    // Remove margin from the node
    delete nodeWithoutMargin.margin;
    
    // Recursively normalize children
    if (nodeWithoutMargin.children) {
      nodeWithoutMargin.children = nodeWithoutMargin.children.map(child => normalizeNode(child));
    }
    
    // Create wrapper node for margins
    const wrapper: NodeData = {
      type: `${node.type || 'DIV'}_WRAPPER`,
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
      backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent
      display: 'block',
      padding: margin, // Convert margin to wrapper padding
      parentDisplay: node.parentDisplay,
      // Inherit sizing behavior from the original node
      widthCSS: node.widthCSS,
      heightCSS: node.heightCSS,
      // Inherit flex properties if the node was a flex item
      flexGrow: node.flexGrow,
      flexShrink: node.flexShrink,
      children: [nodeWithoutMargin]
    };
    
    // Apply auto layout configuration to wrapper
    const layoutConfig = calculateFigmaLayoutConfig(wrapper);
    wrapper.figmaLayoutMode = layoutConfig.layoutMode;
    wrapper.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
    wrapper.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
    wrapper.figmaLayoutWrap = layoutConfig.layoutWrap;
    wrapper.figmaItemSpacing = layoutConfig.itemSpacing;
    wrapper.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
    
    return wrapper;
  }
  
  // Recursively normalize children if no wrapper needed
  if (normalizedNode.children) {
    normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
  }
  
  return normalizedNode;
}

/**
 * Removes redundant default values that don't affect layout or rendering
 * @param node - The node to clean up
 * @returns Node with redundant defaults removed
 */
function cleanupDefaults(node: NodeData): NodeData {
  const cleaned = { ...node };
  
  // Remove zero padding
  if (cleaned.padding && isZeroBoxModel(cleaned.padding)) {
    delete cleaned.padding;
  }
  
  // Remove zero border width
  if (cleaned.borderWidth === 0) {
    delete cleaned.borderWidth;
    delete cleaned.borderColor;
    delete cleaned.borderStyle;
  }
  
  // Remove full opacity
  if (cleaned.opacity === 1) {
    delete cleaned.opacity;
  }
  
  // Remove zero letter spacing
  if (cleaned.letterSpacing === 0) {
    delete cleaned.letterSpacing;
  }
  
  // Remove default line height
  if (cleaned.lineHeight === 'normal') {
    delete cleaned.lineHeight;
  }
  
  // Remove default text decoration
  if (cleaned.textDecoration === 'none') {
    delete cleaned.textDecoration;
  }
  
  // Remove default text transform
  if (cleaned.textTransform === 'none') {
    delete cleaned.textTransform;
  }
  
  // Remove zero z-index for static positioning
  if (cleaned.zIndex === 0 && (!cleaned.position || cleaned.position === 'static')) {
    delete cleaned.zIndex;
  }
  
  // Remove default flex values when not in flex context
  if (cleaned.display !== 'flex' && cleaned.parentDisplay !== 'flex') {
    if (cleaned.flexGrow === 0) delete cleaned.flexGrow;
    if (cleaned.flexShrink === 1) delete cleaned.flexShrink;
  }
  
  // Recursively clean children
  if (cleaned.children) {
    cleaned.children = cleaned.children.map(child => cleanupDefaults(child));
  }
  
  return cleaned;
}

/**
 * Checks if a BoxModel has all zero values
 */
function isZeroBoxModel(boxModel: BoxModel): boolean {
  return boxModel.top === 0 && 
         boxModel.right === 0 && 
         boxModel.bottom === 0 && 
         boxModel.left === 0;
}

/**
 * Converts CSS border-style to Figma dash pattern
 * @param borderStyle - CSS border style (solid, dashed, dotted, etc.)
 * @param borderWidth - Border width in pixels for scaling patterns
 * @returns Dash pattern array for Figma, or undefined for solid borders
 */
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
    
    case 'solid':
    case 'none':
    case 'hidden':
    default:
      return undefined;
  }
}

/**
 * Parses CSS font-family string into a fallback chain array
 * @param fontFamily - CSS font-family string like "Helvetica, Arial, sans-serif"
 * @returns Array of font names with generic families resolved
 */
function parseFontFallbackChain(fontFamily: string): string[] {
  const fonts = fontFamily
    .split(',')
    .map(font => font.trim().replace(/["']/g, '')) // Remove quotes
    .filter(font => font.length > 0);
  
  const fallbackChain: string[] = [];
  
  for (const font of fonts) {
    if (font === 'sans-serif') {
      fallbackChain.push('Inter');
    } else if (font === 'serif') {
      fallbackChain.push('Times');
    } else if (font === 'monospace') {
      fallbackChain.push('Monaco');
    } else {
      fallbackChain.push(font);
    }
  }
  
  // Ensure Inter is always the final fallback
  if (fallbackChain.indexOf('Inter') === -1) {
    fallbackChain.push('Inter');
  }
  
  return fallbackChain;
}
/**
 * Converts CSS line-height to Figma line height format
 * @param lineHeight - CSS line-height value (number, string with units, or 'normal')
 * @param fontSize - Font size in pixels for relative calculations
 * @returns Figma line height object with value and unit
 */
function convertLineHeightToFigma(lineHeight: string | number, fontSize: number): { value: number; unit: 'PIXELS' | 'PERCENT' } {
  if (typeof lineHeight === 'number') {
    // Unitless number - multiply by 100 for percentage
    return { value: lineHeight * 100, unit: 'PERCENT' };
  }
  
  const stringValue = String(lineHeight).trim();
  
  // Handle pixel values
  if (stringValue.includes('px')) {
    const pixels = parseFloat(stringValue);
    return { value: pixels, unit: 'PIXELS' };
  }
  
  // Handle percentage values
  if (stringValue.includes('%')) {
    const percent = parseFloat(stringValue);
    return { value: percent, unit: 'PERCENT' };
  }
  
  // Handle em/rem values - convert to pixels based on font size
  if (stringValue.includes('em')) {
    const emValue = parseFloat(stringValue);
    const pixels = emValue * fontSize;
    return { value: pixels, unit: 'PIXELS' };
  }
  
  // Handle unitless string numbers
  const numValue = parseFloat(stringValue);
  if (!isNaN(numValue)) {
    return { value: numValue * 100, unit: 'PERCENT' };
  }
  
  // Fallback to normal line height (120% of font size)
  return { value: TEXT.DEFAULT_LINE_HEIGHT, unit: 'PERCENT' };
}

/**
 * Converts CSS text-align to Figma text alignment
 * @param textAlign - CSS text-align value
 * @returns Figma text alignment value
 */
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
    case 'justify':
    default:
      return 'LEFT'; // Fallback for unsupported values
  }
}

/**
 * Converts CSS text-decoration to Figma text decoration
 * @param textDecoration - CSS text-decoration value
 * @returns Figma text decoration value
 */
function convertTextDecorationToFigma(textDecoration: string): 'UNDERLINE' | 'STRIKETHROUGH' | undefined {
  const decoration = textDecoration.toLowerCase();
  
  if (decoration.includes('underline')) {
    return 'UNDERLINE';
  } else if (decoration.includes('line-through')) {
    return 'STRIKETHROUGH';
  }
  
  // Return undefined for 'none' or unsupported values
  return undefined;
}

/**
 * Converts CSS justify-content to Figma primary axis alignment
 * @param justifyContent - CSS justify-content value
 * @returns Figma primary axis alignment value
 */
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
      return 'MIN'; // Default fallback
  }
}

/**
 * Converts CSS align-items to Figma counter axis alignment
 * @param alignItems - CSS align-items value
 * @returns Figma counter axis alignment value
 */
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
    case 'stretch':
      return 'MIN'; // Figma handles stretch differently
    default:
      return 'MIN'; // Default fallback
  }
}

/**
 * Gets default alignment values based on display type and context
 * @param display - The node's display type
 * @param parentDisplay - The parent's display type
 * @returns Object with default alignment values
 */
function getDefaultAlignmentForDisplayType(
  display: string, 
  parentDisplay?: string
): { primaryAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'; counterAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX' } {
  // All display types start with MIN alignment by default
  const defaults = {
    primaryAxisAlignItems: 'MIN' as const,
    counterAxisAlignItems: 'MIN' as const
  };
  
  // Block elements in flex containers may need different alignment
  if (display === 'block' && parentDisplay === 'flex') {
    // Block elements in flex containers keep MIN alignment
    return defaults;
  }
  
  // Flex containers keep MIN alignment (specific flex alignment is handled separately)
  if (display === 'flex') {
    return defaults;
  }
  
  // Inline and inline-block elements
  if (display === 'inline' || display === 'inline-block') {
    return defaults;
  }
  
  // Default for all other display types
  return defaults;
}

/**
 * Calculates Figma auto-layout configuration based on CSS properties
 * @param node - The node to calculate layout config for
 * @returns Figma layout configuration object
 */
function calculateFigmaLayoutConfig(node: NodeData): {
  layoutMode: 'VERTICAL' | 'HORIZONTAL' | 'NONE';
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
    
    // Flex containers: hug contents along main axis by default
    const primaryAxisSizingMode = 'AUTO';
    const counterAxisSizingMode = 'AUTO';
    
    // Handle flex wrap
    const layoutWrap = (node.flexWrap === 'wrap' || node.flexWrap === 'wrap-reverse') ? 'WRAP' : 'NO_WRAP';
    
    // Set spacing from gap
    const itemSpacing = (typeof node.gap === 'number') ? node.gap : 0;
    const counterAxisSpacing = layoutWrap === 'WRAP' ? itemSpacing : 0;
    
    return {
      layoutMode,
      primaryAxisSizingMode,
      counterAxisSizingMode,
      layoutWrap,
      itemSpacing,
      counterAxisSpacing
    };
  } else if (display === 'block') {
    // Block layout uses vertical stacking
    const layoutMode = 'VERTICAL';
    const primaryAxisSizingMode = (node.heightCSS === 'auto') ? 'AUTO' : 'FIXED';
    const counterAxisSizingMode = 'AUTO';
    
    return {
      layoutMode,
      primaryAxisSizingMode,
      counterAxisSizingMode,
      layoutWrap: 'NO_WRAP',
      itemSpacing: 0,
      counterAxisSpacing: 0
    };
  } else {
    // No auto-layout for other display types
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