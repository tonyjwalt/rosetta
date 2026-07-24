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
  
  // Symbol characters (arrows, geometric shapes, etc.) need a font with glyph coverage.
  // Browsers auto-fallback to system symbol fonts, but Figma doesn't — override explicitly.
  if (node.text && containsSymbolCharacters(node.text)) {
    node.fontFamily = 'Noto Sans Symbols 2';
    node.fontFallbackChain = ['Noto Sans Symbols 2', 'Noto Sans', 'Inter'];
  }
  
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
  
  // For per-side borders, extract the correct color from multi-value borderColor
  // Format: "top right bottom left" or "top right/left bottom" (3-value)
  if (node.borderColor && hasNonUniformBorderWidths(node)) {
    node.borderColor = extractDominantBorderColor(node);
  }
}

function hasNonUniformBorderWidths(node: NodeData): boolean {
  const top = node.borderTopWidth || 0;
  const right = node.borderRightWidth || 0;
  const bottom = node.borderBottomWidth || 0;
  const left = node.borderLeftWidth || 0;
  return !(top === right && right === bottom && bottom === left);
}

/**
 * For non-uniform borders, extract the color of the visible (widest) border side.
 * borderColor format from getComputedStyle: "rgb(...) rgb(...) rgb(...) rgb(...)"
 * representing top, right, bottom, left.
 */
function extractDominantBorderColor(node: NodeData): string {
  const colorStr = node.borderColor || '#000000';
  
  // Extract individual rgb(...) values
  const colorMatches = colorStr.match(/rgb\([^)]+\)/g);
  if (!colorMatches || colorMatches.length < 3) return colorStr;
  
  // Find which side has the greatest width
  const sides = [
    node.borderTopWidth || 0,
    node.borderRightWidth || 0,
    node.borderBottomWidth || 0,
    node.borderLeftWidth || 0
  ];
  
  const maxIndex = sides.indexOf(Math.max(...sides));
  return colorMatches[Math.min(maxIndex, colorMatches.length - 1)] || colorStr;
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

// === SYMBOL CHARACTER DETECTION ===

/**
 * Detects text that consists primarily of symbol/geometric characters that
 * common body fonts (Open Sans, Inter, Arial) don't include glyphs for.
 * These need a symbol-capable font to render correctly in Figma.
 * 
 * Covers: Geometric Shapes (U+25A0–25FF), Arrows (U+2190–21FF),
 * Dingbats (U+2700–27BF), Misc Symbols (U+2600–26FF), Box Drawing (U+2500–257F)
 */
const SYMBOL_RANGES = /[\u2190-\u21FF\u2500-\u257F\u25A0-\u25FF\u2600-\u26FF\u2700-\u27BF]/;

function containsSymbolCharacters(text: string): boolean {
  // Only override font when text is predominantly symbols (short text like "▶")
  // Don't override mixed content like "Hello ▶ World"
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (trimmed.length > 3) return false; // Only pure symbol text (1-3 chars)
  return SYMBOL_RANGES.test(trimmed);
}