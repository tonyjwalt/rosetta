/**
 * CSS-to-Figma Property Mapping
 * 
 * DESIGN PRINCIPLE: Pure CSS-to-Figma property conversion with no side effects
 * 
 * This module is responsible for:
 * - Converting CSS properties to Figma-compatible formats
 * - Applying typography and border defaults to node data
 * - Handling CSS unit conversions for text and styling properties
 * - Maintaining CSS compliance for text alignment, decoration, and line height
 */

import type { NodeData } from '@rosetta/types';
import { parseFontFallbackChain, isPositiveNumber } from '@rosetta/utils';
import { DASH_PATTERNS, TEXT } from '@rosetta/constants';

// === MAIN CONVERSION FUNCTIONS ===

export function applyTypographyDefaults(node: NodeData): void {
  if (node.fontFamily) node.fontFallbackChain = parseFontFallbackChain(node.fontFamily);
  if (node.textAlign) node.textAlignFigma = convertTextAlignToFigma(node.textAlign);
  if (node.textDecoration) {
    const figmaDecoration = convertTextDecorationToFigma(node.textDecoration);
    if (figmaDecoration) node.textDecorationFigma = figmaDecoration;
  }
  if (node.lineHeight && node.lineHeight !== 'normal') {
    const fontSize = typeof node.fontSize === 'number' ? node.fontSize : 16;
    node.lineHeightFigma = convertLineHeightToFigma(node.lineHeight, fontSize);
  }
}

export function applyBorderDefaults(node: NodeData): void {
  if (node.borderStyle && isPositiveNumber(node.borderWidth)) {
    const dashPattern = convertBorderStyleToDashPattern(node.borderStyle, node.borderWidth as number);
    if (dashPattern) node.dashPattern = dashPattern;
  }
}

// === TYPOGRAPHY DEFAULTS ===

export function convertLineHeightToFigma(lineHeight: string | number, fontSize: number): { value: number; unit: 'PIXELS' | 'PERCENT' } {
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

export function convertTextAlignToFigma(textAlign: string): 'LEFT' | 'CENTER' | 'RIGHT' {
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

export function convertTextDecorationToFigma(textDecoration: string): 'UNDERLINE' | 'STRIKETHROUGH' | undefined {
  const decoration = textDecoration.toLowerCase();
  
  if (decoration.includes('underline')) {
    return 'UNDERLINE';
  } else if (decoration.includes('line-through')) {
    return 'STRIKETHROUGH';
  }
  
  return undefined;
}

// === BORDER DEFAULTS ===

export function convertBorderStyleToDashPattern(borderStyle: string, borderWidth: number): number[] | undefined {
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