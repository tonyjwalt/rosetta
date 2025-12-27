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
import { isTransparent, parseColor, getFontStyle, parseBoxShadow, isPositiveNumber, toNumber, validateFontAvailability, parseLinearGradient, parseRadialGradient } from './utils';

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

export async function createFrame(data: NodeData): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = data.name!; // Guaranteed by preprocessor
  frame.fills = [];
  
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
  frame.resize(data.width as number, data.height as number);
  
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
}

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
      if (data.figmaGridMinWidth) {
        frame.gridColumnSizes = [
          { type: 'FIXED', value: data.figmaGridMinWidth },
          { type: 'FLEX', value: 1 }
        ];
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
    textNode.characters = data.text;
  } catch (error) {
    // Final fallback to Inter Regular with user notification
    console.error(`Font loading failed for "${data.fontFamily}", using Inter Regular`);
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    textNode.fontName = { family: "Inter", style: "Regular" };
    textNode.characters = data.text;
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
  
  frame.appendChild(textNode);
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
  
  return textNode;
}

export function applyExternalLayout(frame: FrameNode | RectangleNode, data: NodeData): FrameNode | RectangleNode {
  
  // Only apply layout properties to frame nodes
  if (frame.type !== 'FRAME') {
    return frame;
  }
  
  const frameNode = frame as FrameNode;
  
  // Handle absolute positioning
  if (data.isPositioned && data.positioningContext === 'absolute') {
    applyAbsolutePositioning(frameNode, data);
    return frameNode;
  }
  
  // Handle relative positioning
  if (data.isPositioned && data.positioningContext === 'relative') {
    applyRelativePositioning(frameNode, data);
  }
  
  // Grid containers should stretch to fill their parent width
  if (data.display === 'grid') {
    frameNode.layoutAlign = 'STRETCH';
    frameNode.layoutSizingVertical = "HUG";
  }
  
  // Grid children get layoutGrow and minWidth
  if (data.parentDisplay === 'grid' && data.figmaGridLayoutGrow) {
    frameNode.layoutGrow = data.figmaGridLayoutGrow;
    if (data.figmaGridMinWidth) {
      frameNode.minWidth = data.figmaGridMinWidth;
    }
    frameNode.layoutSizingVertical = "HUG";
  }
  
  // Flex containers with auto width should stretch to fill parent
  if (data.display === "flex" && (data.widthCSS === "auto" || !data.widthCSS)) {
    frameNode.layoutAlign = "STRETCH";
  }
  
  // Block elements should stretch to fill their container if width isn't explicitly set
  if (data.display === "block" && data.widthCSS === "auto") {
    frameNode.layoutAlign = "STRETCH";
  }
  
  // direct flex children should stretch to fill their container
  if (data.parentDisplay === "flex" && data.heightCSS === "auto") {
    frameNode.layoutAlign = "STRETCH";
    frameNode.primaryAxisSizingMode = "FIXED";
  }
  
  // Flex items with flex-grow should fill available space
  if (data.parentDisplay === "flex" && data.flexGrow && data.flexGrow > 0) {
    frameNode.layoutGrow = data.flexGrow;
  }
  
  return frameNode;
}

function applyAbsolutePositioning(frame: FrameNode, data: NodeData): void {
  // Skip absolute positioning during node creation - handle in post-processor
  // when all nodes are created and parent layout modes are established
  
  // Use computed position if available, otherwise fall back to x/y
  const x = data.computedX !== undefined ? data.computedX : (data.x as number || 0);
  const y = data.computedY !== undefined ? data.computedY : (data.y as number || 0);
  
  frame.x = x;
  frame.y = y;
  
  console.log(`Deferred absolute positioning to post-processor: x=${x}, y=${y} for ${data.name || data.type}`);
}

function applyRelativePositioning(frame: FrameNode, data: NodeData): void {
  // For relative positioning, adjust position within normal flow
  if (data.computedX !== undefined || data.computedY !== undefined) {
    const x = data.computedX !== undefined ? data.computedX : (data.x as number || 0);
    const y = data.computedY !== undefined ? data.computedY : (data.y as number || 0);
    
    frame.x = x;
    frame.y = y;
    
    console.log(`Applied relative positioning: x=${x}, y=${y} for ${data.name || data.type}`);
  }
}