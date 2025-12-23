/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { isTransparent, parseColor, getFontStyle } from './utils';

export async function createFrame(data: NodeData): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = data.type || "Frame";
  frame.fills = [];
  
  // Background
  if (!isTransparent(data.backgroundColor || '')) {
    const bgColor = parseColor(data.backgroundColor || '#ffffff');
    frame.fills = [{ type: 'SOLID', color: bgColor }];
  }
  
  frame.cornerRadius = data.borderRadius || 0;
  frame.resize(data.width || 100, data.height || 100);
  
  return frame;
}

export function applyLayout(frame: FrameNode, data: NodeData): FrameNode {
  const display = data.display || 'block';

  if (display === 'block') {
    frame.layoutMode = "VERTICAL";
    frame.itemSpacing = 0;
  } else if (display === 'flex') {
    const flexDirection = data.flexDirection || 'row';
    frame.layoutMode = flexDirection === 'column' ? "VERTICAL" : "HORIZONTAL";
    frame.itemSpacing = data.gap || 0;
  }

  // Set sizing mode after layout mode is established
  frame.primaryAxisAlignItems = "MIN";
  frame.counterAxisAlignItems = "MIN";
  frame.counterAxisSizingMode = "AUTO";
  frame.primaryAxisSizingMode = "AUTO";

  // Buttons should stretch to fill their container and center their content
  if (data.type === "BUTTON") {
    frame.primaryAxisAlignItems = "CENTER";
    frame.counterAxisAlignItems = "CENTER";
  }

  
  // Combine padding and margin values
  const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  const margin = data.margin || { top: 0, right: 0, bottom: 0, left: 0 };
  
  if (padding.top || padding.right || padding.bottom || padding.left || 
      margin.top || margin.right || margin.bottom || margin.left) {
    frame.paddingTop = padding.top + margin.top;
    frame.paddingRight = padding.right + margin.right;
    frame.paddingBottom = padding.bottom + margin.bottom;
    frame.paddingLeft = padding.left + margin.left;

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
  
  textNode.fontSize = data.fontSize || 16;
  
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
  
  textNode.fontSize = data.fontSize || 16;
  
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
  
  return textNode;
}

export function applyExternalLayout(frame: FrameNode, data: NodeData): FrameNode {
  // Handle external layout properties that should be set after children are processed
  
  // Buttons should stretch to fill their container
  if (data.type === "BUTTON") {
    frame.layoutAlign = "STRETCH";
    frame.primaryAxisSizingMode = "FIXED";
  }
  
  // Handle absolute positioning if needed
  if (data.position === 'absolute') {
    // Position handling would go here
  }
  
  return frame;
}