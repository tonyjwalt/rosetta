/**
 * Input Validation - Data Integrity and Bounds Checking
 * 
 * DESIGN PRINCIPLE: Validate early, fail gracefully with fallbacks
 * 
 * This module is responsible for:
 * - Validating input data structure and detecting circular references
 * - Enforcing bounds on dimensions, positions, and other numeric properties
 * - Sanitizing CSS properties with fallback values
 * - Ensuring data integrity before node creation
 * - Pruning elements with display:none (invisible elements)
 */

import type { NodeData } from '@rosetta/types';
import { validateColor, validateOpacity, validateDisplay, validateBorderStyle, validateTextAlign, validateFontWeight } from '@rosetta/utils';
import { VALIDATION, DIMENSIONS, BOUNDS } from '@rosetta/constants';
import { errorReporter } from './error-handler';

// === MAIN VALIDATION FUNCTIONS ===

export function validateProperties(node: NodeData): NodeData {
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

export function validateBounds(node: NodeData): NodeData {
  const validated = { ...node };
  
  if (typeof validated.width === 'number') {
    if (validated.width < 0 || validated.width > BOUNDS.MAX_DIMENSION) {
      errorReporter.reportFallback('validation', `Width ${validated.width} out of bounds`, validated.width, DIMENSIONS.DEFAULT_WIDTH);
      validated.width = DIMENSIONS.DEFAULT_WIDTH;
    }
  }
  
  if (typeof validated.height === 'number') {
    if (validated.height < 0 || validated.height > BOUNDS.MAX_DIMENSION) {
      errorReporter.reportFallback('validation', `Height ${validated.height} out of bounds`, validated.height, DIMENSIONS.DEFAULT_HEIGHT);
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

export function detectCircularReferences(node: NodeData, visited = new Set<NodeData>(), path: string[] = []): void {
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

// === BOUNDS VALIDATION ===

function validateDimensions(node: NodeData): void {
  if (typeof node.width === 'number' && node.width < 0) {
    errorReporter.reportFallback('validation', `Negative width ${node.width}`, node.width, DIMENSIONS.DEFAULT_WIDTH);
    node.width = DIMENSIONS.DEFAULT_WIDTH;
  }
  if (typeof node.height === 'number' && node.height < 0) {
    errorReporter.reportFallback('validation', `Negative height ${node.height}`, node.height, DIMENSIONS.DEFAULT_HEIGHT);
    node.height = DIMENSIONS.DEFAULT_HEIGHT;
  }
  if (typeof node.borderWidth === 'number' && node.borderWidth < 0) {
    errorReporter.reportFallback('validation', `Negative border width ${node.borderWidth}`, node.borderWidth, 0);
    node.borderWidth = 0;
  }
  if (typeof node.borderRadius === 'number' && node.borderRadius < 0) {
    errorReporter.reportFallback('validation', `Negative border radius ${node.borderRadius}`, node.borderRadius, 0);
    node.borderRadius = 0;
  }
}

function validatePositionBounds(node: NodeData): void {
  if (typeof node.x === 'number') {
    if (node.x < BOUNDS.MIN_POSITION || node.x > BOUNDS.MAX_POSITION) {
      errorReporter.reportFallback('validation', `X position ${node.x} out of bounds`, node.x, DIMENSIONS.DEFAULT_POSITION);
      node.x = DIMENSIONS.DEFAULT_POSITION;
    }
  }
  
  if (typeof node.y === 'number') {
    if (node.y < BOUNDS.MIN_POSITION || node.y > BOUNDS.MAX_POSITION) {
      errorReporter.reportFallback('validation', `Y position ${node.y} out of bounds`, node.y, DIMENSIONS.DEFAULT_POSITION);
      node.y = DIMENSIONS.DEFAULT_POSITION;
    }
  }
}

function validateFontSizeBounds(node: NodeData): void {
  if (typeof node.fontSize === 'number') {
    if (node.fontSize < BOUNDS.MIN_FONT_SIZE || node.fontSize > BOUNDS.MAX_FONT_SIZE) {
      errorReporter.reportFallback('validation', `Font size ${node.fontSize} out of bounds`, node.fontSize, 16);
      node.fontSize = 16;
    }
  }
}

// === HELPER FUNCTIONS ===

function getNodeIdentifier(node: NodeData): string {
  if (node.name) return `"${node.name}"`;
  if (node.text) return `Text("${node.text.substring(0, 20)}...")`;
  if (node.tag) return node.tag;
  return 'Unknown';
}