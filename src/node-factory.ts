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

export function applyAutoLayout(frame: FrameNode, data: NodeData): FrameNode {
  frame.layoutMode = "VERTICAL";
  
  if (data.padding) {
    frame.paddingTop = data.padding.top;
    frame.paddingRight = data.padding.right;
    frame.paddingBottom = data.padding.bottom;
    frame.paddingLeft = data.padding.left;
    frame.itemSpacing = 8;
    frame.primaryAxisAlignItems = "CENTER";
    frame.counterAxisAlignItems = "CENTER";
    frame.counterAxisSizingMode = "AUTO";
    frame.primaryAxisSizingMode = "AUTO";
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