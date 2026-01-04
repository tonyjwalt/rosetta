/// <reference types="@figma/plugin-typings" />

/**
 * Node Factory - Figma Node Creation
 * 
 * DESIGN PRINCIPLE: Keep this module simple and focused on Figma API calls.
 * All business logic, data transformations, and defaults should be handled
 * in the preprocessor. This module should trust that incoming data is
 * already normalized and ready for direct Figma node creation.
 * 
 * This separation ensures:
 * - Easy testing of complex logic in preprocessor
 * - Simple, reliable Figma operations here
 * - Clear separation of concerns
 */

import { NodeData } from './types';
import { isTransparent, parseColor, getFontStyle, parseBoxShadow, parseTextShadow, isPositiveNumber, toNumber, validateFontAvailability, parseLinearGradient, parseRadialGradient, PerformanceLogger, debugNode } from './utils';
import { errorReporter, safeExecute } from './error-handler';

// === MAIN NODE CREATORS ===
// High-level node creation functions - the primary interface

export async function createFrame(data: NodeData): Promise<FrameNode> {
  return PerformanceLogger.timeAsync('createFigmaNode', async () => {
    const frame = figma.createFrame();
    frame.name = data.name!; // Guaranteed by preprocessor
    frame.fills = [];
        
    // Set dimensions directly during creation
    const width = data.width !== undefined ? toNumber(data.width) : 100;
    const height = data.height !== undefined ? toNumber(data.height) : 100;
    frame.resize(width, height);
    
    // Background
    if (!isTransparent(data.backgroundColor!)) {
      const bgColor = parseColor(data.backgroundColor!);
      frame.fills = [{ type: 'SOLID', color: bgColor }];
    }
    
    // Gradient background
    if (data.backgroundImage) {
      const linearGradient = parseLinearGradient(data.backgroundImage);
      const radialGradient = parseRadialGradient(data.backgroundImage);
      
      if (linearGradient) {
        frame.fills = [linearGradient];
      } else if (radialGradient) {
        frame.fills = [radialGradient];
      }
    }
    
    // Background image - placeholder color determined by preprocessor
    if (data.backgroundImageSrc) {
      const placeholderFill: SolidPaint = {
        type: 'SOLID',
        color: parseColor(data.backgroundImagePlaceholderColor!)
      };
      frame.fills = [placeholderFill];
      frame.name = `${frame.name} (Image: ${data.backgroundImageSrc})`;
    }
    
    // Border/Stroke
    if (isPositiveNumber(data.borderWidth)) {
      const borderColor = parseColor(data.borderColor || '#000000');
      frame.strokes = [{ type: 'SOLID', color: borderColor }];
      frame.strokeWeight = data.borderWidth as number;
      
      // Apply dash pattern if processed by preprocessor
      if (data.dashPattern) {
        frame.dashPattern = data.dashPattern;
      }
    }
    
    // Apply border radius - guaranteed by preprocessor
    if (typeof data.borderRadius === 'number') {
      frame.cornerRadius = data.borderRadius;
    }
    
    // Opacity
    if (data.opacity !== undefined && data.opacity < 1) {
      frame.opacity = data.opacity;
    }
    
    // Box Shadow
    if (data.boxShadow) {
      frame.effects = parseBoxShadow(data.boxShadow);
    }
    
    // Clips content - set by preprocessor based on CSS overflow
    if (data.clipsContent !== undefined) {
      frame.clipsContent = data.clipsContent;
    }
    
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
  const headingLevel = data.type || 'H1';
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
  // Keep existing naming logic for containers
  return frame;
}

// === SPECIALIZED CREATORS ===
// Specialized node types with unique requirements

export async function createImageNode(data: NodeData): Promise<RectangleNode> {
  const rect = figma.createRectangle();
  rect.name = data.name!; // Guaranteed by preprocessor
  
  // Set dimensions
  rect.resize(data.width as number, data.height as number);
  
  // Create placeholder fill for image - color determined by preprocessor
  const placeholderFill: SolidPaint = {
    type: 'SOLID',
    color: parseColor(data.imagePlaceholderColor!)
  };
  rect.fills = [placeholderFill];
  
  // Apply border radius - guaranteed by preprocessor
  if (typeof data.borderRadius === 'number') {
    rect.cornerRadius = data.borderRadius;
  }
  
  // Apply opacity
  if (data.opacity !== undefined && data.opacity < 1) {
    rect.opacity = data.opacity;
  }
  
  // Border/Stroke
  if (isPositiveNumber(data.borderWidth)) {
    const borderColor = parseColor(data.borderColor || '#000000');
    rect.strokes = [{ type: 'SOLID', color: borderColor }];
    rect.strokeWeight = data.borderWidth as number;
    
    // Apply dash pattern if processed by preprocessor
    if (data.dashPattern) {
      rect.dashPattern = data.dashPattern;
    }
  }
  
  // Box Shadow
  if (data.boxShadow) {
    rect.effects = parseBoxShadow(data.boxShadow);
  }
  
  return rect;
}

export async function createSVGNode(data: NodeData): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = data.name!; // Guaranteed by preprocessor
  
  // Set dimensions
  frame.resize(data.width as number, data.height as number);
  
  // Background color is already processed by preprocessor
  const bgColor = parseColor(data.backgroundColor!);
  frame.fills = [{ type: 'SOLID', color: bgColor }];
  
  // Apply border radius - guaranteed by preprocessor
  if (typeof data.borderRadius === 'number') {
    frame.cornerRadius = data.borderRadius;
  }
  
  // Apply opacity
  if (data.opacity !== undefined && data.opacity < 1) {
    frame.opacity = data.opacity;
  }
  
  // Add SVG indicator to name
  frame.name = `${frame.name} (SVG)`;
  
  // Note: Full SVG support would require parsing the SVG content
  // and creating appropriate vector nodes
  
  return frame;
}

export async function createTextNode(data: NodeData): Promise<TextNode> {
  const textNode = figma.createText();
  
  try {
    // Use improved font fallback chain from preprocessor
    const fontFamily = data.fontFamily || 'Inter';
    const fontWeight = data.fontWeight || '400';
    const validFont = await validateFontAvailability(fontFamily, fontWeight);
    
    // Provide user feedback for font fallbacks
    if (validFont.fallbackUsed) {
      console.warn(`Font fallback: "${fontFamily}" → "${validFont.family}" (${validFont.style})`);
    }
    
    textNode.fontName = { family: validFont.family, style: validFont.style };
    textNode.characters = data.text || "";
  } catch (error) {
    // Final fallback to Inter Regular with user notification
    console.error(`Font loading failed for "${data.fontFamily}", using Inter Regular`);
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    textNode.fontName = { family: "Inter", style: "Regular" };
    textNode.characters = data.text || "";
  }
  
  textNode.fontSize = data.fontSize as number; // Guaranteed by preprocessor
  
  // Letter spacing
  if (data.letterSpacing !== undefined) {
    textNode.letterSpacing = { value: data.letterSpacing as number, unit: "PIXELS" };
  }
  
  // Line height - use preprocessed Figma format
  if (data.lineHeightFigma) {
    textNode.lineHeight = data.lineHeightFigma;
  }
  
  // Text color - guaranteed by preprocessor
  const textColor = parseColor(data.color!);
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  
  // Text alignment - use preprocessed Figma format
  if (data.textAlignFigma) {
    textNode.textAlignHorizontal = data.textAlignFigma;
  }
  textNode.textAlignVertical = "CENTER";
  textNode.textAutoResize = "WIDTH_AND_HEIGHT";
  
  // Text decoration - use preprocessed Figma format
  if (data.textDecorationFigma) {
    textNode.textDecoration = data.textDecorationFigma;
  }
  
  // Text Shadow
  if (data.textShadow) {
    textNode.effects = parseTextShadow(data.textShadow);
  }
  
  return textNode;
}

// === LAYOUT APPLICATION ===
// Functions that apply layout and positioning to existing nodes

export function applyLayout(frame: FrameNode, data: NodeData): FrameNode {
  // Apply preprocessed Figma layout configuration
  if (data.figmaLayoutMode && data.figmaLayoutMode !== 'NONE') {
    if (data.figmaLayoutMode === 'GRID') {
      // Apply Grid Layout Mode
      frame.layoutMode = 'GRID';
      
      // Apply sizing modes
      if (data.figmaPrimaryAxisSizingMode) {
        frame.primaryAxisSizingMode = data.figmaPrimaryAxisSizingMode;
      }
      if (data.figmaCounterAxisSizingMode) {
        frame.counterAxisSizingMode = data.figmaCounterAxisSizingMode;
      }
      
      // Set grid spacing - use semantic grid properties directly
      if (typeof data.figmaGridColumnGap === 'number') {
        (frame as any).gridColumnGap = data.figmaGridColumnGap;
      }
      if (typeof data.figmaGridRowGap === 'number') {
        (frame as any).gridRowGap = data.figmaGridRowGap;
      }

      
      // Define column sizes for repeat(auto-fit, minmax(300px, 1fr))
      if (data.figmaGridMinWidth && data.children) {
        // Use the actual number of children as column count
        const columnsCount = data.children.length;
        
        // Create equal FLEX columns for each child - Figma infers count from array length
        const columnSizes: GridTrackSize[] = [];
        for (let i = 0; i < columnsCount; i++) {
          columnSizes.push({ type: 'FLEX', value: 1 });
        }
        
        // Set column sizes - this should automatically set the column count
        frame.gridColumnSizes = columnSizes;
      }
    } else {
      // Apply Auto Layout
      frame.layoutMode = data.figmaLayoutMode;
      
      // Apply sizing modes
      if (data.figmaPrimaryAxisSizingMode) {
        frame.primaryAxisSizingMode = data.figmaPrimaryAxisSizingMode;
      }
      if (data.figmaCounterAxisSizingMode) {
        frame.counterAxisSizingMode = data.figmaCounterAxisSizingMode;
      }
      
      // Apply spacing
      if (typeof data.figmaItemSpacing === 'number') {
        frame.itemSpacing = data.figmaItemSpacing;
      }
      
      // Apply wrap and counter axis spacing
      if (data.figmaLayoutWrap === 'WRAP') {
        frame.layoutWrap = 'WRAP';
        if (typeof data.figmaCounterAxisSpacing === 'number') {
          frame.counterAxisSpacing = data.figmaCounterAxisSpacing;
        }
      }
    }
  }

  // Apply pre-converted alignment from preprocessor
  if (data.primaryAxisAlignItems) {
    frame.primaryAxisAlignItems = data.primaryAxisAlignItems;
  }
  if (data.counterAxisAlignItems) {
    frame.counterAxisAlignItems = data.counterAxisAlignItems;
  }
  
  // Apply padding - guaranteed by preprocessor, but add safety check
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
    
    // Use improved font fallback chain from preprocessor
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
  
  // Apply text properties with error handling
  await safeExecute(() => {
    textNode.fontSize = data.fontSize as number; // Guaranteed by preprocessor
    
    // Letter spacing
    if (data.letterSpacing !== undefined) {
      textNode.letterSpacing = { value: data.letterSpacing as number, unit: "PIXELS" };
    }
    
    // Line height - use preprocessed Figma format
    if (data.lineHeightFigma) {
      textNode.lineHeight = data.lineHeightFigma;
    }
    
    // Text color - guaranteed by preprocessor
    const textColor = parseColor(data.color!);
    textNode.fills = [{ type: 'SOLID', color: textColor }];
    
    // Text alignment - use preprocessed Figma format
    if (data.textAlignFigma) {
      textNode.textAlignHorizontal = data.textAlignFigma;
    }
    textNode.textAlignVertical = "CENTER";
    textNode.textAutoResize = data.figmaLayoutSizingHorizontal === 'FILL' ? "HEIGHT" : "WIDTH_AND_HEIGHT";
    

    
    // Text decoration - use preprocessed Figma format
    if (data.textDecorationFigma) {
      textNode.textDecoration = data.textDecorationFigma;
    }
    
    // Text Shadow
    if (data.textShadow) {
      textNode.effects = parseTextShadow(data.textShadow);
    }
  }, 'figma-api', 'Applying text properties');
  
  frame.appendChild(textNode);
  
  // Set text node layout sizing when parent has auto-layout
  if (frame.layoutMode !== 'NONE' && data.figmaLayoutSizingHorizontal === 'FILL') {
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
  
  // minWidth works regardless of parent layout mode
  if (data.figmaGridMinWidth) {
    frameNode.minWidth = data.figmaGridMinWidth;
  }
  
  return frameNode;
}