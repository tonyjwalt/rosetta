/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { isTransparent, parseColor, getFontStyle, parseBoxShadow, isPositiveNumber, toNumber } from './utils';

export async function createFrame(data: NodeData): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = data.name || data.type || "Frame";
  frame.fills = [];
  
  // Background
  if (!isTransparent(data.backgroundColor || '')) {
    const bgColor = parseColor(data.backgroundColor || '#ffffff');
    frame.fills = [{ type: 'SOLID', color: bgColor }];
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
  frame.resize(toNumber(data.width) || 100, toNumber(data.height) || 100);
  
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
  const display = data.display || 'block';

  if (display === 'block') {
    frame = applyBlockLayout(frame, data);
  } else if (display === 'flex') {
    frame = applyFlexLayout(frame, data);
  }

  // Set sizing mode after layout mode is established
  frame.primaryAxisAlignItems = "MIN";
  frame.counterAxisAlignItems = "MIN";
  
  // Center align button content regardless of layout type
  if (data.type === "BUTTON") {
    frame.primaryAxisAlignItems = "CENTER";
    frame.counterAxisAlignItems = "CENTER";
  }
  
  // Apply padding
  const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  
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
  return frame;
}

function applyFlexLayout(frame: FrameNode, data: NodeData): FrameNode {
  const flexDirection = data.flexDirection || 'row';
  frame.layoutMode = flexDirection === 'column' ? "VERTICAL" : "HORIZONTAL";
  frame.itemSpacing = toNumber(data.gap);
  
  // Flex containers: hug contents along main axis by default
  frame.primaryAxisSizingMode = "AUTO";
  
  // Set counter axis sizing based on widthCSS for horizontal flex (or heightCSS for vertical)
  if (flexDirection === 'row') {
    // For horizontal flex, counter axis is width - use FIXED to allow stretching
    frame.counterAxisSizingMode = (data.widthCSS === "auto" || !data.widthCSS) ? "FIXED" : "AUTO";
    console.log('Flex row container', data.type, 'widthCSS:', data.widthCSS, 'counterAxisSizingMode:', frame.counterAxisSizingMode);
  } else {
    // For vertical flex, counter axis is height - use FIXED to allow stretching
    frame.counterAxisSizingMode = (data.heightCSS === "auto" || !data.heightCSS) ? "FIXED" : "AUTO";
    console.log('Flex column container', data.type, 'heightCSS:', data.heightCSS, 'counterAxisSizingMode:', frame.counterAxisSizingMode);
  }
  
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
    const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
    const fontStyle = getFontStyle(data.fontWeight || "400");
    
    await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
    textNode.fontName = { family: fontFamily, style: fontStyle };
    textNode.characters = data.text;
  } catch (error) {
    // Fallback to Inter Regular
    try {
      const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
      await figma.loadFontAsync({ family: fontFamily, style: "Regular" });
      textNode.fontName = { family: fontFamily, style: "Regular" };
      textNode.characters = data.text;
    } catch {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.fontName = { family: "Inter", style: "Regular" };
      textNode.characters = data.text;
    }
  }
  
  textNode.fontSize = toNumber(data.fontSize) || 16;
  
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
  
  // Text color
  const textColor = parseColor(data.color || '#000000');
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  
  // Text alignment
  const textAlign = data.textAlign || "center";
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
    const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
    const fontStyle = getFontStyle(data.fontWeight || "400");
    
    await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
    textNode.fontName = { family: fontFamily, style: fontStyle };
    textNode.characters = data.text || "";
  } catch (error) {
    // Fallback to Inter Regular
    try {
      const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
      await figma.loadFontAsync({ family: fontFamily, style: "Regular" });
      textNode.fontName = { family: fontFamily, style: "Regular" };
      textNode.characters = data.text || "";
    } catch {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.fontName = { family: "Inter", style: "Regular" };
      textNode.characters = data.text || "";
    }
  }
  
  textNode.fontSize = toNumber(data.fontSize) || 16;
  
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
  
  // Text color
  const textColor = parseColor(data.color || '#000000');
  textNode.fills = [{ type: 'SOLID', color: textColor }];
  
  // Text alignment
  const textAlign = data.textAlign || "center";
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

export function applyExternalLayout(frame: FrameNode, data: NodeData): FrameNode {
  
  // Flex containers with auto width should stretch to fill parent
  if (data.display === "flex" && (data.widthCSS === "auto" || !data.widthCSS)) {
    console.log('Setting flex container to STRETCH:', data.type, data.widthCSS);
    frame.layoutAlign = "STRETCH";
  }
  
  // Block elements should stretch to fill their container if width isn't explicitly set
  if (data.display === "block" && data.widthCSS === "auto") {
    frame.layoutAlign = "STRETCH";
  }
  
  // direct flex children should stretch to fill their container
  if (data.parentDisplay === "flex" && data.heightCSS === "auto") {
    console.log('Overriding layoutAlign for flex child:', data.type);
    frame.layoutAlign = "STRETCH";
    frame.primaryAxisSizingMode = "FIXED";
  }
  
  // Flex items with flex-grow should fill available space
  if (data.parentDisplay === "flex" && data.flexGrow && data.flexGrow > 0) {
    frame.layoutGrow = data.flexGrow;
  }
  
  console.log('Final layoutAlign for', data.type, ':', frame.layoutAlign);
  
  // Handle absolute positioning if needed
  if (data.position === 'absolute') {
    // Position handling would go here
  }
  
  return frame;
}