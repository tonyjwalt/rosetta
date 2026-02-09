/// <reference types="@figma/plugin-typings" />

import { errorReporter, retryOnce } from './error-handler';
import { NodeData } from './types';

// Font availability cache for performance optimization with LRU eviction
const fontCache = new Map<string, FontName>();
const FONT_CACHE_LIMIT = 100;
let fontCacheHits = 0;
let fontCacheMisses = 0;

// Simple LRU eviction for font cache
function evictOldestFont(): void {
  if (fontCache.size >= FONT_CACHE_LIMIT) {
    const firstKey = fontCache.keys().next().value;
    if (firstKey) {
      fontCache.delete(firstKey);
    }
  }
}

// Get font cache statistics
export function getFontCacheStats(): { hits: number; misses: number; size: number; hitRate: number } {
  const total = fontCacheHits + fontCacheMisses;
  const hitRate = total > 0 ? (fontCacheHits / total) * 100 : 0;
  
  return {
    hits: fontCacheHits,
    misses: fontCacheMisses,
    size: fontCache.size,
    hitRate: Math.round(hitRate * 10) / 10 // Round to 1 decimal
  };
}

// Performance monitoring
export interface PerformanceMetrics {
  operation: string;
  duration: number;
  nodeCount?: number;
  depth?: number;
}

export class PerformanceLogger {
  static time<T>(operation: string, fn: () => T): T {
    const start = Date.now();
    const result = fn();
    const duration = Date.now() - start;
    
    this.logMetrics({ operation, duration });
    return result;
  }
  
  static async timeAsync<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    const result = await fn();
    const duration = Date.now() - start;
    
    this.logMetrics({ operation, duration });
    return result;
  }
  
  static logMetrics(metrics: PerformanceMetrics): void {
    const { operation, duration, nodeCount, depth } = metrics;
    
    // Log performance warnings
    if (duration > 5000) {
      console.warn(`⚠️ Slow operation: ${operation} took ${duration.toFixed(1)}ms`);
    } else if (duration > 1000) {
      console.log(`⏱️ ${operation}: ${duration.toFixed(1)}ms`);
    }
    
    // Log dataset warnings
    if (nodeCount && nodeCount > 500) {
      console.warn(`⚠️ Large dataset: ${nodeCount} nodes`);
    }
    
    if (depth && depth > 50) {
      console.warn(`⚠️ Deep nesting: ${depth} levels`);
    }
    
    // Log font cache performance if this is a font operation
    if (operation === 'validateFontAvailability') {
      const stats = getFontCacheStats();
      if (stats.hitRate < 50 && stats.hits + stats.misses > 10) {
        console.warn(`⚠️ Low font cache hit rate: ${stats.hitRate}% (${stats.hits}/${stats.hits + stats.misses})`);
      }
    }
  }
}

// Helper to check if color is transparent
export function isTransparent(colorString: string): boolean {
  if (!colorString) return true;
  return colorString === 'transparent' || 
         colorString === 'rgba(0, 0, 0, 0)' ||
         colorString.includes('rgba') && colorString.includes(', 0)');
}

// Helper to convert color strings to Figma RGB {r:1, g:0, b:0}
export function parseColor(colorString: string) {
  // Handle hex colors
  if (colorString.startsWith('#')) {
    const hex = colorString.slice(1);
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;
    return { r, g, b };
  }
  
  // Handle rgb/rgba
  const match = colorString.match(/\d+/g);
  if (!match || match.length < 3) return { r: 1, g: 1, b: 1 }; // Default white
  return {
    r: parseInt(match[0]) / 255,
    g: parseInt(match[1]) / 255,
    b: parseInt(match[2]) / 255
  };
}

// Map font weights to Figma font styles with proper fallback logic
export function getFontStyle(fontWeight: string): string {
  const weight = parseInt(fontWeight) || 400;
  const availableWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const weightMap: { [key: number]: string } = {
    100: 'Thin',
    200: 'Extra Light', 
    300: 'Light',
    400: 'Regular',
    500: 'Medium',
    600: 'Semi Bold',
    700: 'Bold',
    800: 'Extra Bold',
    900: 'Black'
  };
  
  // If exact match exists, return it
  if (weightMap[weight]) {
    return weightMap[weight];
  }
  
  let fallbackWeight: number;
  
  if (weight < 400) {
    // Look for lighter weights first (descending)
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    fallbackWeight = lighterWeights[0] || heavierWeights[0] || 400;
  } else if (weight <= 500) {
    // Look between target and 500 (ascending), then lighter (descending), then heavier
    const rangeWeights = availableWeights.filter(w => w >= weight && w <= 500).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > 500).sort((a, b) => a - b);
    fallbackWeight = rangeWeights[0] || lighterWeights[0] || heavierWeights[0] || 400;
  } else {
    // Look for heavier weights first (ascending), then lighter (descending)
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    fallbackWeight = heavierWeights[0] || lighterWeights[0] || 400;
  }
  
  return weightMap[fallbackWeight] || 'Regular';
}

// Parse CSS box-shadow to Figma effects
export function parseBoxShadow(boxShadow: string): Effect[] {
  if (!boxShadow || boxShadow === 'none') return [];
  
  // Simple parser for basic box-shadow: "rgba(0, 0, 0, 0.1) 0px 4px 16px 0px"
  const match = boxShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px(?:\s+([\d.-]+)px)?/);
  
  if (!match) return [];
  
  const [, colorStr, offsetX, offsetY, blur, spread] = match;
  const color = parseColor(colorStr);
  
  // Extract alpha from rgba if present
  let alpha = 1;
  const alphaMatch = colorStr.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);
  if (alphaMatch) {
    alpha = parseFloat(alphaMatch[1]);
  }
  
  return [{
    type: 'DROP_SHADOW',
    color: { ...color, a: alpha },
    offset: { x: parseFloat(offsetX), y: parseFloat(offsetY) },
    radius: parseFloat(blur),
    spread: spread ? parseFloat(spread) : 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
}

// Parse CSS text-shadow to Figma effects
export function parseTextShadow(textShadow: string): Effect[] {
  if (!textShadow || textShadow === 'none') return [];
  
  // Parse text-shadow: "rgba(0, 0, 0, 0.7) 2px 2px 4px"
  const match = textShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px/);
  
  if (!match) return [];
  
  const [, colorStr, offsetX, offsetY, blur] = match;
  const color = parseColor(colorStr);
  
  // Extract alpha from rgba if present
  let alpha = 1;
  const alphaMatch = colorStr.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);
  if (alphaMatch) {
    alpha = parseFloat(alphaMatch[1]);
  }
  
  return [{
    type: 'DROP_SHADOW',
    color: { ...color, a: alpha },
    offset: { x: parseFloat(offsetX), y: parseFloat(offsetY) },
    radius: parseFloat(blur),
    spread: 0, // text-shadow doesn't have spread
    visible: true,
    blendMode: 'NORMAL'
  }];
}

/**
 * Checks if a value is a positive number (after conversion if it's a string)
 */
export function isPositiveNumber(value: number | string | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'number') return value > 0;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  }
  return false;
}

/**
 * Converts a value to number (handling string conversion)
 */
export function toNumber(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

/**
 * Validates a color string and returns a fallback if invalid
 */
export function validateColor(color: string | undefined, fallback: string = '#000000'): string {
  if (!color) return fallback;
  
  // Valid color formats: hex, rgb, rgba, hsl, hsla, named colors, transparent
  const colorRegex = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent|[a-zA-Z]+)$/;
  
  if (colorRegex.test(color.trim())) {
    return color;
  }
  
  errorReporter.reportFallback('validation', `Invalid color "${color}"`, color, fallback);
  return fallback;
}

/**
 * Validates opacity value and clamps to valid range
 */
export function validateOpacity(opacity: number | string | undefined): number {
  if (opacity === undefined || opacity === null) return 1;
  
  const num = typeof opacity === 'string' ? parseFloat(opacity) : opacity;
  
  if (isNaN(num)) {
    errorReporter.reportFallback('validation', `Invalid opacity "${opacity}"`, opacity, 1);
    return 1;
  }
  
  // Clamp to 0-1 range
  return Math.max(0, Math.min(1, num));
}

/**
 * Validates display value against allowed CSS display values
 */
export function validateDisplay(display: string | undefined): string {
  if (!display) return 'block';
  
  const validDisplays = [
    'block', 'flex', 'inline', 'inline-block', 'grid', 'none',
    'table', 'table-row', 'table-cell', 'list-item', 'inline-table',
    'table-caption', 'table-header-group', 'table-row-group', 'table-footer-group'
  ];
  
  if (validDisplays.indexOf(display) !== -1) {
    return display;
  }
  
  errorReporter.reportFallback('validation', `Invalid display "${display}"`, display, 'block');
  return 'block';
}

/**
 * Validates border style against allowed CSS border-style values
 */
export function validateBorderStyle(borderStyle: string | undefined): string {
  if (!borderStyle) return 'solid';
  
  const validStyles = ['solid', 'dashed', 'dotted', 'double', 'none', 'hidden'];
  
  if (validStyles.indexOf(borderStyle) !== -1) {
    return borderStyle;
  }
  
  errorReporter.reportFallback('validation', `Invalid border-style "${borderStyle}"`, borderStyle, 'solid');
  return 'solid';
}

/**
 * Validates text-align value against allowed CSS text-align values
 */
export function validateTextAlign(textAlign: string | undefined): string {
  if (!textAlign) return 'left';
  
  const validAligns = ['left', 'center', 'right', 'justify', 'start', 'end'];
  
  if (validAligns.indexOf(textAlign) !== -1) {
    return textAlign;
  }
  
  errorReporter.reportFallback('validation', `Invalid text-align "${textAlign}"`, textAlign, 'left');
  return 'left';
}

/**
 * Validates font-weight value
 */
export function validateFontWeight(fontWeight: string | number | undefined): string {
  if (!fontWeight) return '400';
  
  const weight = String(fontWeight);
  const validWeights = ['100', '200', '300', '400', '500', '600', '700', '800', '900', 'normal', 'bold'];
  
  if (validWeights.indexOf(weight) !== -1) {
    return weight === 'normal' ? '400' : weight === 'bold' ? '700' : weight;
  }
  
  // Try to parse as number and find closest valid weight
  const num = parseInt(weight);
  if (!isNaN(num)) {
    const weights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
    const closest = weights.reduce((prev, curr) => 
      Math.abs(curr - num) < Math.abs(prev - num) ? curr : prev
    );
    errorReporter.reportFallback('validation', `Invalid font-weight "${fontWeight}"`, fontWeight, String(closest));
    return String(closest);
  }
  
  errorReporter.reportFallback('validation', `Invalid font-weight "${fontWeight}"`, fontWeight, '400');
  return '400';
}

/**
 * Validates font availability with caching and enhanced error handling
 * Returns the first available font from the fallback chain
 */
export async function validateFontAvailability(
  fontFamily: string, 
  fontWeight: string = '400'
): Promise<{ family: string; style: string; fallbackUsed?: boolean }> {
  return PerformanceLogger.timeAsync('validateFontAvailability', async () => {
    const fontStyle = getFontStyle(fontWeight);
    const fallbackChain = parseFontFallbackChain(fontFamily);
    const primaryFont = fallbackChain[0];
    
    // Try each font in the fallback chain
    for (let i = 0; i < fallbackChain.length; i++) {
      const family = fallbackChain[i];
      
      const cachedResult = checkFontCache(family, fontStyle, primaryFont);
      if (cachedResult) return cachedResult;
      
      const loadResult = await loadFontWithRetry(family, fontStyle, primaryFont);
      if (loadResult) return loadResult;
      
      // Try fallback weight for primary font
      if (i === 0) {
        const fallbackWeightResult = await tryFallbackWeight(family, fontStyle);
        if (fallbackWeightResult) return fallbackWeightResult;
      }
    }
    
    // Final fallback to Inter Regular
    return await loadFinalFallback(primaryFont);
  });
}

// === FONT VALIDATION HELPERS ===

function checkFontCache(
  family: string, 
  fontStyle: string, 
  primaryFont: string
): { family: string; style: string; fallbackUsed?: boolean } | null {
  const cacheKey = `${family}-${fontStyle}`;
  
  if (fontCache.has(cacheKey)) {
    fontCacheHits++;
    const cachedFont = fontCache.get(cacheKey)!;
    
    // Move to end for LRU (delete and re-add)
    fontCache.delete(cacheKey);
    fontCache.set(cacheKey, cachedFont);
    
    return { 
      ...cachedFont, 
      fallbackUsed: family !== primaryFont 
    };
  }
  
  fontCacheMisses++;
  return null;
}

async function loadFontWithRetry(
  family: string, 
  fontStyle: string, 
  primaryFont: string
): Promise<{ family: string; style: string; fallbackUsed?: boolean } | null> {
  const loadResult = await retryOnce(
    () => figma.loadFontAsync({ family, style: fontStyle }),
    'font',
    `Loading font "${family}" (${fontStyle})`
  );
  
  if (loadResult !== null) {
    const result = { family, style: fontStyle };
    const cacheKey = `${family}-${fontStyle}`;
    
    // Evict oldest font if cache is full
    evictOldestFont();
    fontCache.set(cacheKey, result);
    
    if (family !== primaryFont) {
      errorReporter.reportFallback('font', `Font "${primaryFont}" not available`, primaryFont, family);
    }
    
    return { 
      ...result, 
      fallbackUsed: family !== primaryFont 
    };
  }
  
  return null;
}

async function tryFallbackWeight(
  family: string, 
  originalStyle: string
): Promise<{ family: string; style: string; fallbackUsed?: boolean } | null> {
  if (originalStyle === 'Regular') return null;
  
  const regularResult = await retryOnce(
    () => figma.loadFontAsync({ family, style: 'Regular' }),
    'font',
    `Loading font "${family}" (Regular as fallback)`
  );
  
  if (regularResult !== null) {
    const result = { family, style: 'Regular' };
    evictOldestFont();
    fontCache.set(`${family}-Regular`, result);
    
    errorReporter.reportFallback('font', `Font weight "${originalStyle}" not available for "${family}"`, originalStyle, 'Regular');
    return { 
      ...result, 
      fallbackUsed: true 
    };
  }
  
  return null;
}

async function loadFinalFallback(
  primaryFont: string
): Promise<{ family: string; style: string; fallbackUsed: boolean }> {
  const finalFallback = { family: 'Inter', style: 'Regular' };
  const interResult = await retryOnce(
    () => figma.loadFontAsync(finalFallback),
    'font',
    'Loading Inter Regular as final fallback'
  );
  
  if (interResult !== null) {
    evictOldestFont();
    fontCache.set('Inter-Regular', finalFallback);
  } else {
    errorReporter.reportError('font', 'Critical: Even Inter Regular font failed to load');
  }
  
  errorReporter.reportFallback('font', `All fonts in chain failed for "${primaryFont}"`, primaryFont, 'Inter');
  return { 
    ...finalFallback, 
    fallbackUsed: true 
  };
}

/**
 * Parses font-family string into fallback chain array with extended system font support
 */
export function parseFontFallbackChain(fontFamily: string): string[] {
  const fonts = fontFamily
    .split(',')
    .map(font => font.trim().replace(/[\"']/g, ''))
    .filter(font => font.length > 0);
  
  const fallbackChain: string[] = [];
  
  for (const font of fonts) {
    // Extended generic font family mappings
    if (font === 'sans-serif' || font === 'system-ui') {
      fallbackChain.push('Inter');
    } else if (font === 'serif' || font === 'ui-serif') {
      fallbackChain.push('Times');
    } else if (font === 'monospace' || font === 'ui-monospace') {
      fallbackChain.push('Monaco');
    } else if (font === 'cursive') {
      fallbackChain.push('Apple Chancery');
    } else if (font === 'fantasy') {
      fallbackChain.push('Papyrus');
    } else {
      fallbackChain.push(font);
    }
  }
  
  // Add system-specific fallbacks
  if (fallbackChain.indexOf('Inter') === -1) {
    fallbackChain.push('Inter');
  }
  
  return fallbackChain;
}

/**
 * Parse CSS linear-gradient to Figma gradient fill
 */
export function parseLinearGradient(backgroundImage: string): GradientPaint | null {
  if (!backgroundImage || !backgroundImage.includes('linear-gradient')) {
    return null;
  }
  
  const gradientContent = extractGradientContent(backgroundImage, 'linear-gradient');
  if (!gradientContent) return null;
  
  const parts = splitGradientParts(gradientContent);
  if (parts.length < 3) return null;
  
  const angle = parseGradientAngle(parts[0]);
  const transform = calculateLinearGradientTransform(angle);
  const gradientStops = parseColorStops(parts.slice(1));
  
  if (gradientStops.length < 2) return null;
  
  return {
    type: 'GRADIENT_LINEAR',
    gradientTransform: transform,
    gradientStops
  };
}

/**
 * Parse CSS radial-gradient to Figma gradient fill
 */
export function parseRadialGradient(backgroundImage: string): GradientPaint | null {
  if (!backgroundImage || !backgroundImage.includes('radial-gradient')) {
    return null;
  }
  
  const gradientContent = extractGradientContent(backgroundImage, 'radial-gradient');
  if (!gradientContent) return null;
  
  const parts = splitGradientParts(gradientContent);
  if (parts.length < 2) return null;
  
  const colorStartIndex = parts[0] && (parts[0].includes('circle') || parts[0].includes('ellipse')) ? 1 : 0;
  const gradientStops = parseColorStops(parts.slice(colorStartIndex));
  
  if (gradientStops.length < 2) return null;
  
  const transform = calculateRadialGradientTransform();
  
  return {
    type: 'GRADIENT_RADIAL',
    gradientTransform: transform,
    gradientStops
  };
}

// === GRADIENT PARSING HELPERS ===

function extractGradientContent(backgroundImage: string, gradientType: string): string | null {
  const startIndex = backgroundImage.indexOf(`${gradientType}(`);
  if (startIndex === -1) return null;
  
  const prefixLength = gradientType.length + 1; // +1 for opening parenthesis
  let parenCount = 0;
  let endIndex = -1;
  
  for (let i = startIndex + prefixLength; i < backgroundImage.length; i++) {
    if (backgroundImage[i] === '(') parenCount++;
    if (backgroundImage[i] === ')') {
      if (parenCount === 0) {
        endIndex = i;
        break;
      }
      parenCount--;
    }
  }
  
  return endIndex === -1 ? null : backgroundImage.substring(startIndex + prefixLength, endIndex);
}

function splitGradientParts(gradientContent: string): string[] {
  const parts: string[] = [];
  let current = '';
  let parenCount = 0;
  
  for (let i = 0; i < gradientContent.length; i++) {
    const char = gradientContent[i];
    if (char === '(') parenCount++;
    if (char === ')') parenCount--;
    
    if (char === ',' && parenCount === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseGradientAngle(angleStr: string): number {
  if (!angleStr.includes('deg')) return 0;
  return parseFloat(angleStr) || 0;
}

function calculateLinearGradientTransform(angle: number): Transform {
  // Convert CSS angle to Figma transform
  const cartesianRadians = (90 - angle) * Math.PI / 180;
  const cos = Math.cos(cartesianRadians);
  const sin = Math.sin(cartesianRadians);
  
  return [
    [cos, -sin, 0.5 - 0.5 * cos + 0.5 * sin],
    [sin, cos, 0.5 - 0.5 * sin - 0.5 * cos]
  ] as Transform;
}

function calculateRadialGradientTransform(): Transform {
  return [
    [1, 0, 0],
    [0, 1, 0]
  ] as Transform;
}

function parseColorStops(colorParts: string[]): ColorStop[] {
  const gradientStops: ColorStop[] = [];
  
  for (const colorStop of colorParts) {
    const colorMatch = colorStop.trim().match(/(rgb\([^)]+\))\s+(\d+)%/);
    if (colorMatch) {
      const [, colorStr, positionStr] = colorMatch;
      const color = parseColor(colorStr);
      const position = parseFloat(positionStr) / 100;
      
      gradientStops.push({
        color: { ...color, a: 1 },
        position
      });
    }
  }
  
  return gradientStops;
}

/**
 * Checks if a root node needs a neutral wrapper container
 */
export function needsNeutralWrapper(node: NodeData): boolean {
  return hasLayoutContext(node) || 
         hasPositioningContext(node) ||
         hasComplexStyling(node);
}

/**
 * Checks if node has layout context that should be preserved
 */
export function hasLayoutContext(node: NodeData): boolean {
  return node.display === 'flex' || 
         node.display === 'grid' ||
         node.display === 'inline-flex' ||
         node.display === 'inline-grid';
}

/**
 * Checks if node has positioning context that should be preserved
 */
export function hasPositioningContext(node: NodeData): boolean {
  return node.position === 'absolute' ||
         node.position === 'fixed' ||
         node.position === 'sticky';
}

/**
 * Checks if node has complex styling that should be preserved
 */
export function hasComplexStyling(node: NodeData): boolean {
  return !!(node.transform) || 
         (typeof node.zIndex === 'number' && node.zIndex > 0) ||
         (node.overflow !== undefined && node.overflow !== 'visible');
}

/**
 * Creates a neutral wrapper container for the original data
 */
export function createNeutralWrapper(originalData: NodeData): NodeData {
  console.log('🔧 WRAPPER DEBUG: Creating neutral wrapper for node:', originalData.nodeId || 'unknown', 'display:', originalData.display, 'figmaGridAutoFit:', originalData.figmaGridAutoFit);
  
  // Use relative positioning if child has absolute positioning
  const wrapperPosition = hasPositioningContext(originalData) ? 'relative' : 'static';
  
  const childData = {
    ...originalData,
    x: 0, // Child positioned at (0,0) relative to wrapper
    y: 0
  };
  
  console.log('🔧 WRAPPER DEBUG: Child data preserved - display:', childData.display, 'figmaGridAutoFit:', childData.figmaGridAutoFit);
  
  const wrapper = {
    nodeId: 'neutral-root-container',
    type: 'DIV',
    display: 'block',
    position: wrapperPosition,
    // Flag to prevent position normalization from changing relative to static
    isNeutralWrapper: wrapperPosition === 'relative',
    x: originalData.x || 0,
    y: originalData.y || 0,
    width: originalData.width || 'auto',
    height: originalData.height || 'auto',
    // Neutral styling - no interference
    backgroundColor: 'transparent',
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    borderWidth: 0,
    // Preserve overflow behavior in wrapper if needed
    overflow: originalData.overflow,
    clipsContent: originalData.overflow === 'hidden',
    children: [childData]
  };
  
  console.log('🔧 WRAPPER DEBUG: Wrapper created with child - wrapper display:', wrapper.display, 'child display:', wrapper.children[0].display, 'child figmaGridAutoFit:', wrapper.children[0].figmaGridAutoFit);
  
  return wrapper;
}


export function removeUndefinedProperties<T extends Record<string, any>>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  
  for (const key in obj) {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  
  return result;
}

// === DEBUGGING UTILITIES ===

// Global debug target - set this to focus logging on specific nodes
let debugTargets: Set<string> = new Set();

/**
 * Set which node IDs to debug (clears previous targets)
 */
export function setDebugTargets(...nodeIds: string[]): void {
  debugTargets = new Set(nodeIds);
  console.log(`🎯 Debug targets set:`, Array.from(debugTargets));
}

/**
 * Add node IDs to debug targets
 */
export function addDebugTargets(...nodeIds: string[]): void {
  nodeIds.forEach(id => debugTargets.add(id));
  console.log(`🎯 Debug targets updated:`, Array.from(debugTargets));
}

/**
 * Clear all debug targets
 */
export function clearDebugTargets(): void {
  debugTargets.clear();
  console.log(`🎯 Debug targets cleared`);
}

/**
 * Logs detailed information about a specific node during processing (only if targeted)
 */
export function debugNode(nodeId: string, stage: string, data: any, context?: string): void {
  if (!debugTargets.has(nodeId)) return;
  
  const prefix = `🔍 [${nodeId}] ${stage}`;
  const suffix = context ? ` (${context})` : '';
  console.log(`${prefix}${suffix}:`, data);
}

/**
 * Logs the data flow for a node through multiple processing stages (only if targeted)
 */
export function debugNodeFlow(nodeId: string, stages: { [stage: string]: any }): void {
  if (!debugTargets.has(nodeId)) return;
  
  console.log(`🔄 Node Flow: ${nodeId}`);
  for (const stage in stages) {
    if (stages.hasOwnProperty(stage)) {
      console.log(`  ${stage}:`, stages[stage]);
    }
  }
}

/**
 * Logs comparison between expected and actual values for debugging (only if targeted)
 */
export function debugComparison(nodeId: string, property: string, expected: any, actual: any): void {
  if (!debugTargets.has(nodeId)) return;
  
  const match = JSON.stringify(expected) === JSON.stringify(actual);
  const icon = match ? '✅' : '❌';
  console.log(`${icon} [${nodeId}] ${property}:`);
  console.log('  Expected:', expected);
  console.log('  Actual:', actual);
}