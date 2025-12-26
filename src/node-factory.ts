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
import { isTransparent, parseColor, getFontStyle, parseBoxShadow, isPositiveNumber, toNumber } from './utils';

export async function createImageNode(data: NodeData): Promise<RectangleNode> {
  const rect = figma.createRectangle();
  rect.name = data.name!; // Guaranteed by preprocessor
  
  // Set dimensions
  rect.resize(toNumber(data.width), toNumber(data.height));
  
  // Create placeholder fill for image
  // Note: Figma requires actual image bytes to create image fills
  // This would need to be enhanced to fetch and process the image
  const placeholderFill: SolidPaint = {
    type: 'SOLID',
    color: { r: 0.8, g: 0.8, b: 0.8 } // Gray placeholder
  };
  rect.fills = [placeholderFill];
  
  // Add image source to name for reference
  if (data.imageSrc) {
    rect.name = `${rect.name} (${data.imageSrc})`;
  }
  
  // Apply border radius
  rect.cornerRadius = toNumber(data.borderRadius);
  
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
  frame.resize(toNumber(data.width), toNumber(data.height));
  
  // Background color is already processed by preprocessor
  const bgColor = parseColor(data.backgroundColor!);
  frame.fills = [{ type: 'SOLID', color: bgColor }];
  
  // Apply border radius
  frame.cornerRadius = toNumber(data.borderRadius);
  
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
  
  // Background image
  if (data.backgroundImageSrc) {
    // Create placeholder for background image
    // Note: Figma requires actual image bytes to create image fills
    // This would need to be enhanced to fetch and process the image
    const placeholderFill: SolidPaint = {
      type: 'SOLID',
      color: { r: 0.9, g: 0.9, b: 0.9 } // Light gray placeholder
    };
    frame.fills = [placeholderFill];
    frame.name = `${frame.name} (Image: ${data.backgroundImageSrc})`;
  }
  
  // Border/Stroke
  if (isPositiveNumber(data.borderWidth)) {
    const borderColor = parseColor(data.borderColor || '#000000');
    frame.strokes = [{ type: 'SOLID', color: borderColor }];
    frame.strokeWeight = toNumber(data.borderWidth);
    
    // Handle border style if needed (Figma has limited support)
    if (data.borderStyle === 'dashed') {
      frame.dashPattern = [5, 5]; // Simple dashed pattern
    }
  }
  
  frame.cornerRadius = toNumber(data.borderRadius);
  frame.resize(toNumber(data.width), toNumber(data.height));
  
  // Opacity
  if (data.opacity !== undefined && data.opacity < 1) {
    frame.opacity = data.opacity;
  }
  
  // Box Shadow
  if (data.boxShadow) {
    frame.effects = parseBoxShadow(data.boxShadow);
  }
  
  return frame;
}

export function applyLayout(frame: FrameNode, data: NodeData): FrameNode {
  const display = data.display!; // Guaranteed by preprocessor

  // Set default alignment before applying layout-specific rules
  frame.primaryAxisAlignItems = "MIN";
  frame.counterAxisAlignItems = "MIN";

  if (display === 'block') {
    frame = applyBlockLayout(frame, data);
  } else if (display === 'flex') {
    frame = applyFlexLayout(frame, data);
  }

  // Center align button content regardless of layout type (override any previous settings)
  if (data.type === "BUTTON") {
    frame.primaryAxisAlignItems = "CENTER";
    frame.counterAxisAlignItems = "CENTER";
  }
  
  // Apply padding - guaranteed by preprocessor
  const padding = data.padding!;
  
  if (padding.top || padding.right || padding.bottom || padding.left) {
    frame.paddingTop = toNumber(padding.top);
    frame.paddingRight = toNumber(padding.right);
    frame.paddingBottom = toNumber(padding.bottom);
    frame.paddingLeft = toNumber(padding.left);
  }
  
  // Handle margins for flex containers (since they don't get wrapped)
  if (display === 'flex' && data.margin) {
    const margin = data.margin;
    // Convert margins to Figma's layout positioning
    // Note: This is a simplified approach - in a full implementation,
    // we might need to handle this at the parent level
    if (margin.top) {
      // For now, we'll store margin info for parent to handle
      // This could be improved by handling margins in the parent's layout
    }
  }
  
  return frame;
}

function applyBlockLayout(frame: FrameNode, data: NodeData): FrameNode {
  frame.layoutMode = "VERTICAL";
  frame.itemSpacing = 0;
  frame.primaryAxisSizingMode = (data.heightCSS === 'auto') ? "AUTO" : "FIXED";
  frame.counterAxisSizingMode = "AUTO";
  
  // Handle text-align for block containers
  if (data.textAlign === 'center') {
    frame.counterAxisAlignItems = "CENTER";
  }
  
  return frame;
}

function applyFlexLayout(frame: FrameNode, data: NodeData): FrameNode {
  const flexDirection = data.flexDirection!; // Guaranteed by preprocessor
  frame.layoutMode = flexDirection === 'column' ? "VERTICAL" : "HORIZONTAL";
  frame.itemSpacing = toNumber(data.gap);
  
  // Flex containers: hug contents along main axis by default
  frame.primaryAxisSizingMode = "AUTO";
  
  // Set counter axis sizing - use AUTO for auto width/height to allow stretching
  frame.counterAxisSizingMode = "AUTO";
  
  // Apply flex wrap
  if (data.flexWrap === 'wrap' || data.flexWrap === 'wrap-reverse') {
    frame.layoutWrap = "WRAP";
    frame.counterAxisSpacing = toNumber(data.gap); // Set vertical gap for wrapping
  }
  
  // Apply justify-content (primary axis alignment)
  if (data.justifyContent) {
    switch (data.justifyContent) {
      case 'flex-start':
      case 'start':
        frame.primaryAxisAlignItems = "MIN";
        break;
      case 'center':
        frame.primaryAxisAlignItems = "CENTER";
        break;
      case 'flex-end':
      case 'end':
        frame.primaryAxisAlignItems = "MAX";
        break;
      case 'space-between':
        frame.primaryAxisAlignItems = "SPACE_BETWEEN";
        break;
    }
  }
  
  // Apply align-items (counter axis alignment)
  if (data.alignItems) {
    switch (data.alignItems) {
      case 'flex-start':
      case 'start':
        frame.counterAxisAlignItems = "MIN";
        break;
      case 'center':
        frame.counterAxisAlignItems = "CENTER";
        break;
      case 'flex-end':
      case 'end':
        frame.counterAxisAlignItems = "MAX";
        break;
      case 'stretch':
        frame.counterAxisAlignItems = "MIN"; // Figma handles stretch differently
        break;
    }
  }
  
  return frame;
}

export async function addTextNode(frame: FrameNode, data: NodeData): Promise<FrameNode> {
  if (!data.text) return frame;
  
  const textNode = figma.createText();
  
  try {
    const fontFamily = data.fontFamily!.split(',')[0].trim(); // Guaranteed by preprocessor
    const fontStyle = getFontStyle(data.fontWeight!); // Guaranteed by preprocessor
    
    await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
    textNode.fontName = { family: fontFamily, style: fontStyle };
    textNode.characters = data.text;
  } catch (error) {
    // Fallback to Inter Regular
    try {
      const fontFamily = data.fontFamily!.split(',')[0].trim();
      await figma.loadFontAsync({ family: fontFamily, style: "Regular" });
      textNode.fontName = { family: fontFamily, style: "Regular" };
      textNode.characters = data.text;
    } catch {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.fontName = { family: "Inter", style: "Regular" };
      textNode.characters = data.text;
    }
  }
  
  textNode.fontSize = toNumber(data.fontSize); // Guaranteed by preprocessor
  
  // Letter spacing
  if (data.letterSpacing !== undefined) {
    textNode.letterSpacing = { value: toNumber(data.letterSpacing), unit: "PIXELS" };
  }
  
  // Line height
  if (data.lineHeight && data.lineHeight !== "normal") {
    if (typeof data.lineHeight === "string" && data.lineHeight.includes("px")) {
      const pixels = parseFloat(data.lineHeight);
      textNode.lineHeight = { value: pixels, unit: "PIXELS" };
    } else if (typeof data.lineHeight === "number") {
      textNode.lineHeight = { value: data.lineHeight * 100, unit: "PERCENT" };
    }
  }
  
  // Text color - guaranteed by preprocessor
  const textColor = parseColor(data.color!);
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  
  // Text alignment - guaranteed by preprocessor
  const textAlign = data.textAlign!;
  if (textAlign === "start" || textAlign === "left") {
    textNode.textAlignHorizontal = "LEFT";
  } else if (textAlign === "center") {
    textNode.textAlignHorizontal = "CENTER";
  } else if (textAlign === "end" || textAlign === "right") {
    textNode.textAlignHorizontal = "RIGHT";
  }
  textNode.textAlignVertical = "CENTER";
  textNode.textAutoResize = "WIDTH_AND_HEIGHT";
  
  // Text decoration
  if (data.textDecoration) {
    if (data.textDecoration.includes("underline")) {
      textNode.textDecoration = "UNDERLINE";
    } else if (data.textDecoration.includes("line-through")) {
      textNode.textDecoration = "STRIKETHROUGH";
    }
  }
  
  frame.appendChild(textNode);
  return frame;
}

export async function createTextNode(data: NodeData): Promise<TextNode> {
  const textNode = figma.createText();
  
  try {
    const fontFamily = data.fontFamily!.split(',')[0].trim(); // Guaranteed by preprocessor
    const fontStyle = getFontStyle(data.fontWeight!); // Guaranteed by preprocessor
    
    await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
    textNode.fontName = { family: fontFamily, style: fontStyle };
    textNode.characters = data.text || "";
  } catch (error) {
    // Fallback to Inter Regular
    try {
      const fontFamily = data.fontFamily!.split(',')[0].trim();
      await figma.loadFontAsync({ family: fontFamily, style: "Regular" });
      textNode.fontName = { family: fontFamily, style: "Regular" };
      textNode.characters = data.text || "";
    } catch {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.fontName = { family: "Inter", style: "Regular" };
      textNode.characters = data.text || "";
    }
  }
  
  textNode.fontSize = toNumber(data.fontSize); // Guaranteed by preprocessor
  
  // Letter spacing
  if (data.letterSpacing !== undefined) {
    textNode.letterSpacing = { value: toNumber(data.letterSpacing), unit: "PIXELS" };
  }
  
  // Line height
  if (data.lineHeight && data.lineHeight !== "normal") {
    if (typeof data.lineHeight === "string" && data.lineHeight.includes("px")) {
      const pixels = parseFloat(data.lineHeight);
      textNode.lineHeight = { value: pixels, unit: "PIXELS" };
    } else if (typeof data.lineHeight === "number") {
      textNode.lineHeight = { value: data.lineHeight * 100, unit: "PERCENT" };
    }
  }
  
  // Text color - guaranteed by preprocessor
  const textColor = parseColor(data.color!);
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  
  // Text alignment - guaranteed by preprocessor
  const textAlign = data.textAlign!;
  if (textAlign === "start" || textAlign === "left") {
    textNode.textAlignHorizontal = "LEFT";
  } else if (textAlign === "center") {
    textNode.textAlignHorizontal = "CENTER";
  } else if (textAlign === "end" || textAlign === "right") {
    textNode.textAlignHorizontal = "RIGHT";
  }
  textNode.textAlignVertical = "CENTER";
  textNode.textAutoResize = "WIDTH_AND_HEIGHT";
  
  // Text decoration
  if (data.textDecoration) {
    if (data.textDecoration.includes("underline")) {
      textNode.textDecoration = "UNDERLINE";
    } else if (data.textDecoration.includes("line-through")) {
      textNode.textDecoration = "STRIKETHROUGH";
    }
  }
  
  return textNode;
}

export function applyExternalLayout(frame: FrameNode | RectangleNode, data: NodeData): FrameNode | RectangleNode {
  
  // Only apply layout properties to frame nodes
  if (frame.type !== 'FRAME') {
    return frame;
  }
  
  const frameNode = frame as FrameNode;
  
  // Flex containers with auto width should stretch to fill parent
  if (data.display === "flex" && (data.widthCSS === "auto" || !data.widthCSS)) {
    console.log('Setting flex container to STRETCH:', data.type, data.widthCSS);
    frameNode.layoutAlign = "STRETCH";
  }
  
  // Block elements should stretch to fill their container if width isn't explicitly set
  if (data.display === "block" && data.widthCSS === "auto") {
    frameNode.layoutAlign = "STRETCH";
  }
  
  // direct flex children should stretch to fill their container
  if (data.parentDisplay === "flex" && data.heightCSS === "auto") {
    console.log('Overriding layoutAlign for flex child:', data.type);
    frameNode.layoutAlign = "STRETCH";
    frameNode.primaryAxisSizingMode = "FIXED";
  }
  
  // Flex items with flex-grow should fill available space
  if (data.parentDisplay === "flex" && data.flexGrow && data.flexGrow > 0) {
    frameNode.layoutGrow = data.flexGrow;
  }
  
  console.log('Final layoutAlign for', data.type, ':', frameNode.layoutAlign);
  
  // Handle absolute positioning if needed
  if (data.position === 'absolute') {
    // Position handling would go here
  }
  
  return frameNode;
}