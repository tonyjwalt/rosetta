/// <reference types="@figma/plugin-typings" />

/**
 * Node Factory - Figma Node Creation
 * 
 * DESIGN PRINCIPLE: Keep this module simple and focused on Figma API calls.
 * All business logic, data transformations, and defaults should be handled
 * in the preprocessor. This module should trust that incoming data is
 * already normalized and ready for direct Figma node creation.
 */

import type { NodeData } from '@rosetta/types';
import { 
  isTransparent, 
  parseColor, 
  getFontStyle, 
  parseBoxShadow, 
  parseTextShadow, 
  isPositiveNumber, 
  toNumber, 
  parseLinearGradient, 
  parseRadialGradient, 
  PerformanceLogger, 
  debugNode,
  parseFontFallbackChain,
  safeExecute,
  retryOnce
} from '@rosetta/utils';
import { errorReporter } from '@rosetta/preprocessor';
import { bindTextFillToVariable, bindVariables } from './variable-binding';

export { findOrCreateCollection, findOrCreateColorVariable, findOrCreateFloatVariable, bindTextFillToVariable, bindVariables } from './variable-binding';
export { reset as resetVariableBindingStats, getSummary as getVariableBindingSummary } from './variable-binding-stats';
export type { VariableBindingSummary } from './variable-binding-stats';

// === FONT CACHE ===
const fontCache = new Map<string, { family: string; style: string }>();
const FONT_CACHE_MAX_SIZE = 100;
let fontCacheHits = 0;
let fontCacheMisses = 0;

function evictOldestFont(): void {
  if (fontCache.size >= FONT_CACHE_MAX_SIZE) {
    const firstKey = fontCache.keys().next().value;
    if (firstKey) fontCache.delete(firstKey);
  }
}

export function getFontCacheStats(): { hits: number; misses: number; size: number; hitRate: number } {
  const total = fontCacheHits + fontCacheMisses;
  return {
    hits: fontCacheHits,
    misses: fontCacheMisses,
    size: fontCache.size,
    hitRate: total > 0 ? (fontCacheHits / total) * 100 : 0
  };
}

// === FONT VALIDATION (Figma API) ===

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
    
    for (let i = 0; i < fallbackChain.length; i++) {
      const family = fallbackChain[i];
      
      const cachedResult = checkFontCache(family, fontStyle, primaryFont);
      if (cachedResult) return cachedResult;
      
      const loadResult = await loadFontWithRetry(family, fontStyle, primaryFont);
      if (loadResult) return loadResult;
      
      if (i === 0) {
        const fallbackWeightResult = await tryFallbackWeight(family, fontStyle);
        if (fallbackWeightResult) return fallbackWeightResult;
      }
    }
    
    return await loadFinalFallback(primaryFont);
  });
}

// === MAIN NODE CREATORS ===

export async function createFrame(data: NodeData): Promise<FrameNode> {
  return PerformanceLogger.timeAsync('createFigmaNode', async () => {
    const frame = figma.createFrame();
    frame.name = data.name!;
    frame.fills = [];
        
    const width = data.width !== undefined ? toNumber(data.width) : 100;
    const height = data.height !== undefined ? toNumber(data.height) : 100;
    frame.resize(width, height);
    
    if (!isTransparent(data.backgroundColor!)) {
      const bgColor = parseColor(data.backgroundColor!);
      frame.fills = [{ type: 'SOLID', color: bgColor }];
    }
    
    if (data.backgroundImage) {
      const linearGradient = parseLinearGradient(data.backgroundImage);
      const radialGradient = parseRadialGradient(data.backgroundImage);
      
      if (linearGradient) {
        frame.fills = [linearGradient];
      } else if (radialGradient) {
        frame.fills = [radialGradient];
      }
    }
    
    if (data.backgroundImageSrc) {
      const placeholderFill: SolidPaint = {
        type: 'SOLID',
        color: parseColor(data.backgroundImagePlaceholderColor!)
      };
      frame.fills = [placeholderFill];
      frame.name = `${frame.name} (Image: ${data.backgroundImageSrc})`;
    }
    
    if (isPositiveNumber(data.borderWidth)) {
      const borderColor = parseColor(data.borderColor || '#000000');
      frame.strokes = [{ type: 'SOLID', color: borderColor }];
      
      // Use per-side stroke weights when borders are non-uniform
      const hasPerSideBorders = data.borderTopWidth !== undefined || 
        data.borderRightWidth !== undefined || 
        data.borderBottomWidth !== undefined || 
        data.borderLeftWidth !== undefined;
      
      if (hasPerSideBorders) {
        const top = data.borderTopWidth || 0;
        const right = data.borderRightWidth || 0;
        const bottom = data.borderBottomWidth || 0;
        const left = data.borderLeftWidth || 0;
        const allSame = top === right && right === bottom && bottom === left;
        
        if (!allSame) {
          frame.strokeTopWeight = top;
          frame.strokeRightWeight = right;
          frame.strokeBottomWeight = bottom;
          frame.strokeLeftWeight = left;
        } else {
          frame.strokeWeight = data.borderWidth as number;
        }
      } else {
        frame.strokeWeight = data.borderWidth as number;
      }
      
      if (data.dashPattern) {
        frame.dashPattern = data.dashPattern;
      }
    }
    
    if (typeof data.borderRadius === 'number') {
      frame.cornerRadius = data.borderRadius;
    }
    
    if (data.opacity !== undefined && data.opacity < 1) {
      frame.opacity = data.opacity;
    }
    
    if (data.boxShadow) {
      frame.effects = parseBoxShadow(data.boxShadow);
    }
    
    if (data.clipsContent !== undefined) {
      frame.clipsContent = data.clipsContent;
    }
    
    await bindVariables(frame, data, 'FRAME');
    
    return frame;
  });
}

export async function createButtonNode(data: NodeData): Promise<FrameNode> {
  const frame = await createFrame(data);
  frame.name = `Button: ${data.text || data.name || 'Button'}`;
  return frame;
}

export async function createHeadingNode(data: NodeData): Promise<FrameNode> {
  const frame = await createFrame(data);
  const headingLevel = data.tag || 'H1';
  frame.name = `${headingLevel}: ${data.text || data.name || 'Heading'}`;
  return frame;
}

export async function createParagraphNode(data: NodeData): Promise<FrameNode> {
  const frame = await createFrame(data);
  frame.name = `Paragraph: ${data.text?.substring(0, 30) || data.name || 'Text'}${data.text && data.text.length > 30 ? '...' : ''}`;
  return frame;
}

export async function createContainerNode(data: NodeData): Promise<FrameNode> {
  const frame = await createFrame(data);
  return frame;
}

// === SPECIALIZED CREATORS ===

export async function createImageNode(data: NodeData): Promise<RectangleNode> {
  const rect = figma.createRectangle();
  rect.name = data.name!;
  
  rect.resize(data.width as number, data.height as number);
  
  const placeholderFill: SolidPaint = {
    type: 'SOLID',
    color: parseColor(data.imagePlaceholderColor!)
  };
  rect.fills = [placeholderFill];
  
  if (typeof data.borderRadius === 'number') {
    rect.cornerRadius = data.borderRadius;
  }
  
  if (data.opacity !== undefined && data.opacity < 1) {
    rect.opacity = data.opacity;
  }
  
  if (isPositiveNumber(data.borderWidth)) {
    const borderColor = parseColor(data.borderColor || '#000000');
    rect.strokes = [{ type: 'SOLID', color: borderColor }];
    rect.strokeWeight = data.borderWidth as number;
    
    if (data.dashPattern) {
      rect.dashPattern = data.dashPattern;
    }
  }
  
  if (data.boxShadow) {
    rect.effects = parseBoxShadow(data.boxShadow);
  }
  
  return rect;
}

export async function createSVGNode(data: NodeData): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = data.name!;
  
  frame.resize(data.width as number, data.height as number);
  
  const bgColor = parseColor(data.backgroundColor!);
  frame.fills = [{ type: 'SOLID', color: bgColor }];
  
  if (typeof data.borderRadius === 'number') {
    frame.cornerRadius = data.borderRadius;
  }
  
  if (data.opacity !== undefined && data.opacity < 1) {
    frame.opacity = data.opacity;
  }
  
  frame.name = `${frame.name} (SVG)`;
  
  return frame;
}

export async function createTextNode(data: NodeData): Promise<TextNode> {
  const textNode = figma.createText();
  
  try {
    const fontFamily = data.fontFamily || 'Inter';
    const fontWeight = data.fontWeight || '400';
    const validFont = await validateFontAvailability(fontFamily, fontWeight);
    
    if (validFont.fallbackUsed) {
      console.warn(`Font fallback: "${fontFamily}" → "${validFont.family}" (${validFont.style})`);
    }
    
    textNode.fontName = { family: validFont.family, style: validFont.style };
    textNode.characters = data.text || "";
  } catch (error) {
    console.error(`Font loading failed for "${data.fontFamily}", using Inter Regular`);
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    textNode.fontName = { family: "Inter", style: "Regular" };
    textNode.characters = data.text || "";
  }
  
  textNode.fontSize = data.fontSize as number;
  
  if (data.letterSpacing !== undefined) {
    textNode.letterSpacing = { value: data.letterSpacing as number, unit: "PIXELS" };
  }
  
  if (data.lineHeightFigma) {
    textNode.lineHeight = data.lineHeightFigma;
  }
  
  const textColor = parseColor(data.color!);
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  await bindVariables(textNode, data, 'TEXT');
  
  if (data.textAlignFigma) {
    textNode.textAlignHorizontal = data.textAlignFigma;
  }
  textNode.textAlignVertical = "CENTER";
  textNode.textAutoResize = "WIDTH_AND_HEIGHT";
  
  if (data.textDecorationFigma) {
    textNode.textDecoration = data.textDecorationFigma;
  }
  
  if (data.textShadow) {
    textNode.effects = parseTextShadow(data.textShadow);
  }
  
  return textNode;
}

// === LAYOUT APPLICATION ===

export function applyLayout(frame: FrameNode, data: NodeData): FrameNode {
  if (data.figmaLayoutMode && data.figmaLayoutMode !== 'NONE') {
    if (data.figmaLayoutMode === 'GRID') {
      frame.layoutMode = 'GRID';
      
      if (data.figmaPrimaryAxisSizingMode) {
        frame.primaryAxisSizingMode = data.figmaPrimaryAxisSizingMode;
      }
      if (data.figmaCounterAxisSizingMode) {
        frame.counterAxisSizingMode = data.figmaCounterAxisSizingMode;
      }
      
      if (typeof data.figmaGridColumnGap === 'number') {
        (frame as any).gridColumnGap = data.figmaGridColumnGap;
      }
      if (typeof data.figmaGridRowGap === 'number') {
        (frame as any).gridRowGap = data.figmaGridRowGap;
      }

      if (data.figmaGridMinWidth && data.children) {
        const columnsCount = data.children.length;
        const columnSizes: GridTrackSize[] = [];
        for (let i = 0; i < columnsCount; i++) {
          columnSizes.push({ type: 'FLEX', value: 1 });
        }
        frame.gridColumnSizes = columnSizes;
      }
    } else {
      frame.layoutMode = data.figmaLayoutMode;
      
      if (data.figmaPrimaryAxisSizingMode) {
        frame.primaryAxisSizingMode = data.figmaPrimaryAxisSizingMode;
      }
      if (data.figmaCounterAxisSizingMode) {
        frame.counterAxisSizingMode = data.figmaCounterAxisSizingMode;
      }
      
      if (typeof data.figmaItemSpacing === 'number') {
        frame.itemSpacing = data.figmaItemSpacing;
      }
      
      if (data.figmaLayoutWrap === 'WRAP') {
        frame.layoutWrap = 'WRAP';
        if (typeof data.figmaCounterAxisSpacing === 'number') {
          frame.counterAxisSpacing = data.figmaCounterAxisSpacing;
        }
      }
    }
  }

  if (data.primaryAxisAlignItems) {
    frame.primaryAxisAlignItems = data.primaryAxisAlignItems;
  }
  if (data.counterAxisAlignItems) {
    frame.counterAxisAlignItems = data.counterAxisAlignItems;
  }
  
  const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  
  if (padding.top || padding.right || padding.bottom || padding.left) {
    frame.paddingTop = padding.top as number;
    frame.paddingRight = padding.right as number;
    frame.paddingBottom = padding.bottom as number;
    frame.paddingLeft = padding.left as number;
  }
  
  return frame;
}

export async function addTextNode(frame: FrameNode, data: NodeData): Promise<FrameNode> {
  if (!data.text) return frame;
  
  const textNode = await safeExecute(async () => {
    const node = figma.createText();
    
    const fontFamily = data.fontFamily || 'Inter';
    const fontWeight = data.fontWeight || '400';
    const validFont = await validateFontAvailability(fontFamily, fontWeight);
    
    node.fontName = { family: validFont.family, style: validFont.style };
    node.characters = data.text || '';
    
    return node;
  }, 'figma-api', `Creating text node: "${data.text.substring(0, 30)}..."`);
  
  if (!textNode) {
    errorReporter.reportSkip('figma-api', `Failed to create text node for: "${data.text}"`);
    return frame;
  }
  
  await safeExecute(async () => {
    textNode.fontSize = data.fontSize as number;
    
    if (data.letterSpacing !== undefined) {
      textNode.letterSpacing = { value: data.letterSpacing as number, unit: "PIXELS" };
    }
    
    if (data.lineHeightFigma) {
      textNode.lineHeight = data.lineHeightFigma;
    }
    
    const textColor = parseColor(data.color!);
    textNode.fills = [{ type: 'SOLID', color: textColor }];
    await bindVariables(textNode, data, 'TEXT');
    
    if (data.textAlignFigma) {
      textNode.textAlignHorizontal = data.textAlignFigma;
    }
    textNode.textAlignVertical = "CENTER";
    const textShouldFill = data.figmaLayoutSizingHorizontal === 'FILL' || (data.figmaLayoutGrow && data.figmaLayoutGrow > 0);
    textNode.textAutoResize = textShouldFill ? "HEIGHT" : "WIDTH_AND_HEIGHT";
    
    if (data.textDecorationFigma) {
      textNode.textDecoration = data.textDecorationFigma;
    }
    
    if (data.textShadow) {
      textNode.effects = parseTextShadow(data.textShadow);
    }
  }, 'figma-api', 'Applying text properties');
  
  frame.appendChild(textNode);
  
  if (frame.layoutMode !== 'NONE' && (data.figmaLayoutSizingHorizontal === 'FILL' || (data.figmaLayoutGrow && data.figmaLayoutGrow > 0))) {
    textNode.layoutSizingHorizontal = 'FILL';
  }

  return frame;
}

export function applyExternalLayout(frame: FrameNode | RectangleNode, data: NodeData): FrameNode | RectangleNode {
  if (frame.type !== 'FRAME') {
    return frame;
  }
  
  const frameNode = frame as FrameNode;
  const parent = frameNode.parent;
  const parentHasAutoLayout = parent && parent.type === 'FRAME' && 
    (parent as FrameNode).layoutMode !== 'NONE';

  if (parentHasAutoLayout) {
    debugNode(data.nodeId || 'unknown', 'apply-external-layout-before', { 
      currentWidth: frameNode.width, 
      currentHeight: frameNode.height,
      verticalSizing: data.figmaLayoutSizingVertical,
      horizontalSizing: data.figmaLayoutSizingHorizontal
    });
    
    if (data.figmaLayoutSizingVertical) {
      frameNode.layoutSizingVertical = data.figmaLayoutSizingVertical;
      debugNode(data.nodeId || 'unknown', 'apply-vertical-sizing', { 
        sizing: data.figmaLayoutSizingVertical,
        heightAfter: frameNode.height
      });
    }
    if (data.figmaLayoutSizingHorizontal) {
      frameNode.layoutSizingHorizontal = data.figmaLayoutSizingHorizontal;
      debugNode(data.nodeId || 'unknown', 'apply-horizontal-sizing', { 
        sizing: data.figmaLayoutSizingHorizontal,
        widthAfter: frameNode.width
      });
    }
    if (data.figmaLayoutAlign) {
      frameNode.layoutAlign = data.figmaLayoutAlign;
    }
    if (data.figmaLayoutGrow) {
      frameNode.layoutGrow = data.figmaLayoutGrow;
    }
    
    debugNode(data.nodeId || 'unknown', 'apply-external-layout-after', { 
      finalWidth: frameNode.width, 
      finalHeight: frameNode.height
    });
  }
  
  if (data.figmaGridMinWidth) {
    frameNode.minWidth = data.figmaGridMinWidth;
  }
  
  // Apply general minWidth constraint (e.g., from flexBasis on flex children)
  if (data.figmaMinWidth) {
    frameNode.minWidth = data.figmaMinWidth;
  }
  
  return frameNode;
}
