/**
 * CSS Unit Conversion - Converts CSS units to pixel values for Figma compatibility
 * 
 * DESIGN PRINCIPLE: Context-aware conversion with parent-relative percentage support
 * 
 * This module is responsible for:
 * - Converting all CSS units (px, %, em, rem, vw, vh, pt, etc.) to pixel values
 * - Providing context-aware percentage conversion using parent dimensions
 * - Handling recursive conversion for nested elements
 * - Normalizing all numeric values for Figma API compatibility
 */

import type { NodeData, BoxModel } from '@rosetta/types';
import { toNumber } from '@rosetta/utils';
import { UNIT_CONVERSION, DIMENSIONS } from '@rosetta/constants';

export interface UnitContext {
  viewportWidth: number;
  viewportHeight: number;
  baseFontSize: number;
  elementFontSize?: number | string;
  parentWidth?: number;
  parentHeight?: number;
}

// === MAIN CONVERSION FUNCTIONS ===

export function convertUnits(node: NodeData, viewportWidth: number = 1920, viewportHeight: number = 1080, baseFontSize: number = 16, parentWidth?: number, parentHeight?: number): NodeData {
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

// === UNIT PARSING ===

export function convertToPixels(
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

export function parseValueAndUnit(value: string): { numValue: number | null; unit: string } {
  const stringValue = String(value).trim();
  if (!stringValue) return { numValue: null, unit: '' };
  
  const match = stringValue.match(/^([+-]?\d*\.?\d+)(.*)$/);
  if (!match) return { numValue: null, unit: '' };
  
  return {
    numValue: parseFloat(match[1]),
    unit: match[2].trim().toLowerCase()
  };
}

// === CONVERSION LOGIC ===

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

// === HELPER FUNCTIONS ===

function convertDimensionalUnits(node: NodeData, context: UnitContext): void {
  node.width = convertToPixels(node.width, context, 'width');
  node.height = convertToPixels(node.height, context, 'height');
  node.x = convertToPixels(node.x, context, 'width');
  node.y = convertToPixels(node.y, context, 'height');
}

function convertTypographyUnits(node: NodeData, context: UnitContext): void {
  if (node.fontSize) node.fontSize = convertToPixels(node.fontSize, context);
  if (node.letterSpacing) node.letterSpacing = convertToPixels(node.letterSpacing, context);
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

function convertBoxModel(boxModel: BoxModel, context: UnitContext): BoxModel {
  return {
    top: toNumber(convertToPixels(boxModel.top, context)),
    right: toNumber(convertToPixels(boxModel.right, context)),
    bottom: toNumber(convertToPixels(boxModel.bottom, context)),
    left: toNumber(convertToPixels(boxModel.left, context))
  };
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