// ============================================================================
// TYPES
// ============================================================================

interface BoxModel {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface NodeData {
  type?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;

  // Background & Visual
  backgroundColor?: string;
  borderRadius?: number;
  opacity?: number;

  // Border properties
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: string;

  // Box model
  padding?: BoxModel;
  margin?: BoxModel;

  // Layout properties
  display?: string;
  position?: string;
  zIndex?: number;

  // Flexbox properties
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  gap?: number;

  // Effects
  boxShadow?: string | null;
  textShadow?: string | null;
  transform?: string | null;

  // Text properties
  text?: string;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: string;
  textAlign?: string;
  lineHeight?: string;
  letterSpacing?: number;
  textDecoration?: string;
  textTransform?: string;

  children?: NodeData[];
}

// ============================================================================
// UTILS
// ============================================================================

// Helper to check if color is transparent
function isTransparent(colorString: string): boolean {
  if (!colorString) return true;
  return colorString === 'transparent' || 
         colorString === 'rgba(0, 0, 0, 0)' ||
         colorString.includes('rgba') && colorString.includes(', 0)');
}

// Helper to convert color strings to Figma RGB {r:1, g:0, b:0}
function parseColor(colorString: string) {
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

// Map font weights to Figma font styles
function getFontStyle(fontWeight: string): string {
  if (fontWeight === "700" || fontWeight === "bold") {
    return "Bold";
  } else if (fontWeight === "600") {
    return "SemiBold";
  } else if (fontWeight === "500") {
    return "Medium";
  } else if (fontWeight === "300") {
    return "Light";
  } else {
    return "Regular";
  }
}

// ============================================================================
// NODE-FACTORY
// ============================================================================

/// <reference types="@figma/plugin-typings" />

async function createFrame(data: NodeData): Promise<FrameNode> {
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

function applyAutoLayout(frame: FrameNode, data: NodeData): FrameNode {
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

async function addTextNode(frame: FrameNode, data: NodeData): Promise<FrameNode> {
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

async function createTextNode(data: NodeData): Promise<TextNode> {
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

// ============================================================================
// MAIN
// ============================================================================

/// <reference types="@figma/plugin-typings" />



// ============================================================================
// Debug
// ============================================================================
// Debug mode - set to true to use sample data, false to show UI
const DEBUG = true;
const debugData: NodeData = {
    "type": "DIV",
    "x": 8,
    "y": 8,
    "width": 615,
    "height": 310.375,
    "backgroundColor": "rgba(0, 0, 0, 0)",
    "borderRadius": 0,
    "opacity": 1,
    "borderWidth": 0,
    "borderColor": "rgb(0, 0, 0)",
    "borderStyle": "none",
    "padding": {
        "top": 0,
        "right": 0,
        "bottom": 0,
        "left": 0
    },
    "margin": {
        "top": 0,
        "right": 0,
        "bottom": 0,
        "left": 0
    },
    "display": "block",
    "position": "static",
    "zIndex": 0,
    "flexDirection": "row",
    "justifyContent": "normal",
    "alignItems": "normal",
    "flexWrap": "nowrap",
    "gap": 0,
    "boxShadow": null,
    "textShadow": null,
    "transform": null,
    "children": [
        {
            "type": "DIV",
            "x": 8,
            "y": 8,
            "width": 615,
            "height": 310.375,
            "backgroundColor": "rgba(0, 0, 0, 0)",
            "borderRadius": 0,
            "opacity": 1,
            "borderWidth": 0,
            "borderColor": "rgb(0, 0, 0)",
            "borderStyle": "none",
            "padding": {
                "top": 32,
                "right": 32,
                "bottom": 32,
                "left": 32
            },
            "margin": {
                "top": 0,
                "right": 0,
                "bottom": 0,
                "left": 0
            },
            "display": "block",
            "position": "static",
            "zIndex": 0,
            "flexDirection": "row",
            "justifyContent": "normal",
            "alignItems": "normal",
            "flexWrap": "nowrap",
            "gap": 0,
            "boxShadow": null,
            "textShadow": null,
            "transform": null,
            "children": [
                {
                    "type": "H1",
                    "x": 40,
                    "y": 61.4375,
                    "width": 551,
                    "height": 38.5,
                    "backgroundColor": "rgba(0, 0, 0, 0)",
                    "borderRadius": 0,
                    "opacity": 1,
                    "borderWidth": 0,
                    "borderColor": "rgb(0, 0, 0)",
                    "borderStyle": "none",
                    "padding": {
                        "top": 0,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "margin": {
                        "top": 21.44,
                        "right": 0,
                        "bottom": 21.44,
                        "left": 0
                    },
                    "display": "block",
                    "position": "static",
                    "zIndex": 0,
                    "flexDirection": "row",
                    "justifyContent": "normal",
                    "alignItems": "normal",
                    "flexWrap": "nowrap",
                    "gap": 0,
                    "boxShadow": null,
                    "textShadow": null,
                    "transform": null,
                    "children": [],
                    "text": "Button Component Demo",
                    "color": "rgb(0, 0, 0)",
                    "fontSize": 32,
                    "fontFamily": "Inter, sans-serif",
                    "fontWeight": "700",
                    "fontStyle": "normal",
                    "textAlign": "start",
                    "lineHeight": "normal",
                    "letterSpacing": 0,
                    "textDecoration": "none",
                    "textTransform": "none"
                },
                {
                    "type": "P",
                    "x": 40,
                    "y": 121.375,
                    "width": 551,
                    "height": 19.5,
                    "backgroundColor": "rgba(0, 0, 0, 0)",
                    "borderRadius": 0,
                    "opacity": 1,
                    "borderWidth": 0,
                    "borderColor": "rgb(0, 0, 0)",
                    "borderStyle": "none",
                    "padding": {
                        "top": 0,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "margin": {
                        "top": 16,
                        "right": 0,
                        "bottom": 16,
                        "left": 0
                    },
                    "display": "block",
                    "position": "static",
                    "zIndex": 0,
                    "flexDirection": "row",
                    "justifyContent": "normal",
                    "alignItems": "normal",
                    "flexWrap": "nowrap",
                    "gap": 0,
                    "boxShadow": null,
                    "textShadow": null,
                    "transform": null,
                    "children": [],
                    "text": "Testing code-to-Figma workflow with various button states",
                    "color": "rgb(0, 0, 0)",
                    "fontSize": 16,
                    "fontFamily": "Inter, sans-serif",
                    "fontWeight": "400",
                    "fontStyle": "normal",
                    "textAlign": "start",
                    "lineHeight": "normal",
                    "letterSpacing": 0,
                    "textDecoration": "none",
                    "textTransform": "none"
                },
                {
                    "type": "DIV",
                    "x": 40,
                    "y": 172.875,
                    "width": 551,
                    "height": 54,
                    "backgroundColor": "rgba(0, 0, 0, 0)",
                    "borderRadius": 0,
                    "opacity": 1,
                    "borderWidth": 0,
                    "borderColor": "rgb(0, 0, 0)",
                    "borderStyle": "none",
                    "padding": {
                        "top": 0,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "margin": {
                        "top": 32,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "display": "flex",
                    "position": "static",
                    "zIndex": 0,
                    "flexDirection": "row",
                    "justifyContent": "normal",
                    "alignItems": "normal",
                    "flexWrap": "wrap",
                    "gap": 16,
                    "boxShadow": null,
                    "textShadow": null,
                    "transform": null,
                    "children": [
                        {
                            "type": "BUTTON",
                            "x": 40,
                            "y": 172.875,
                            "width": 124.3203125,
                            "height": 54,
                            "backgroundColor": "rgb(0, 122, 255)",
                            "borderRadius": 8,
                            "opacity": 1,
                            "borderWidth": 0,
                            "borderColor": "rgb(255, 255, 255)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 8,
                                "right": 16,
                                "bottom": 8,
                                "left": 16
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Small Primary",
                            "color": "rgb(255, 255, 255)",
                            "fontSize": 14,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        },
                        {
                            "type": "BUTTON",
                            "x": 180.3203125,
                            "y": 172.875,
                            "width": 173.578125,
                            "height": 54,
                            "backgroundColor": "rgb(0, 122, 255)",
                            "borderRadius": 8,
                            "opacity": 1,
                            "borderWidth": 0,
                            "borderColor": "rgb(255, 255, 255)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 12,
                                "right": 24,
                                "bottom": 12,
                                "left": 24
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Medium Primary",
                            "color": "rgb(255, 255, 255)",
                            "fontSize": 16,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        },
                        {
                            "type": "BUTTON",
                            "x": 369.8984375,
                            "y": 172.875,
                            "width": 184.53125,
                            "height": 54,
                            "backgroundColor": "rgb(0, 122, 255)",
                            "borderRadius": 8,
                            "opacity": 1,
                            "borderWidth": 0,
                            "borderColor": "rgb(255, 255, 255)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 16,
                                "right": 32,
                                "bottom": 16,
                                "left": 32
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Large Primary",
                            "color": "rgb(255, 255, 255)",
                            "fontSize": 18,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        }
                    ]
                },
                {
                    "type": "DIV",
                    "x": 40,
                    "y": 242.875,
                    "width": 551,
                    "height": 43.5,
                    "backgroundColor": "rgba(0, 0, 0, 0)",
                    "borderRadius": 0,
                    "opacity": 1,
                    "borderWidth": 0,
                    "borderColor": "rgb(0, 0, 0)",
                    "borderStyle": "none",
                    "padding": {
                        "top": 0,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "margin": {
                        "top": 16,
                        "right": 0,
                        "bottom": 0,
                        "left": 0
                    },
                    "display": "flex",
                    "position": "static",
                    "zIndex": 0,
                    "flexDirection": "row",
                    "justifyContent": "normal",
                    "alignItems": "normal",
                    "flexWrap": "wrap",
                    "gap": 16,
                    "boxShadow": null,
                    "textShadow": null,
                    "transform": null,
                    "children": [
                        {
                            "type": "BUTTON",
                            "x": 40,
                            "y": 242.875,
                            "width": 130.875,
                            "height": 43.5,
                            "backgroundColor": "rgb(242, 242, 247)",
                            "borderRadius": 8,
                            "opacity": 1,
                            "borderWidth": 0,
                            "borderColor": "rgb(29, 29, 31)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 12,
                                "right": 24,
                                "bottom": 12,
                                "left": 24
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Secondary",
                            "color": "rgb(29, 29, 31)",
                            "fontSize": 16,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        },
                        {
                            "type": "BUTTON",
                            "x": 186.875,
                            "y": 242.875,
                            "width": 103.7578125,
                            "height": 43.5,
                            "backgroundColor": "rgb(255, 59, 48)",
                            "borderRadius": 8,
                            "opacity": 1,
                            "borderWidth": 0,
                            "borderColor": "rgb(255, 255, 255)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 12,
                                "right": 24,
                                "bottom": 12,
                                "left": 24
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Danger",
                            "color": "rgb(255, 255, 255)",
                            "fontSize": 16,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        },
                        {
                            "type": "BUTTON",
                            "x": 306.6328125,
                            "y": 242.875,
                            "width": 114.5,
                            "height": 43.5,
                            "backgroundColor": "rgb(0, 122, 255)",
                            "borderRadius": 8,
                            "opacity": 0.6,
                            "borderWidth": 0,
                            "borderColor": "rgb(255, 255, 255)",
                            "borderStyle": "none",
                            "padding": {
                                "top": 12,
                                "right": 24,
                                "bottom": 12,
                                "left": 24
                            },
                            "margin": {
                                "top": 0,
                                "right": 0,
                                "bottom": 0,
                                "left": 0
                            },
                            "display": "block",
                            "position": "static",
                            "zIndex": 0,
                            "flexDirection": "row",
                            "justifyContent": "normal",
                            "alignItems": "normal",
                            "flexWrap": "nowrap",
                            "gap": 0,
                            "boxShadow": null,
                            "textShadow": null,
                            "transform": null,
                            "children": [],
                            "text": "Disabled",
                            "color": "rgb(255, 255, 255)",
                            "fontSize": 16,
                            "fontFamily": "Inter, sans-serif",
                            "fontWeight": "500",
                            "fontStyle": "normal",
                            "textAlign": "center",
                            "lineHeight": "normal",
                            "letterSpacing": 0,
                            "textDecoration": "none",
                            "textTransform": "none"
                        }
                    ]
                }
            ]
        }
    ]
};

/**
 * Processes child nodes and positions them relative to parent
 */
async function processChildren(children: NodeData[], parentNode: FrameNode, parentData: NodeData) {
  const padding = parentData.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  
  for (const child of children) {    
    // Create child node and position it
    const childNode = await drawNode(child, parentNode);
    childNode.x = (child.x || 0) - (parentData.x || 0) + padding.left;
    childNode.y = (child.y || 0) - (parentData.y || 0) + padding.top;
  }
}

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode> - The created Figma frame
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  // Create and configure the frame through a functional pipeline
  let newNode = await createFrame(data);
  newNode = applyAutoLayout(newNode, data);
  newNode = await addTextNode(newNode, data);
  
  // Add this node to its parent
  parentNode.appendChild(newNode);

  // Recursively process child nodes
  if (data.children) {
    await processChildren(data.children, newNode, data);
  }
  
  return newNode;
}

/**
 * Main function to process the root JSON data and create Figma components
 * @param rootData - The root node data from JSON
 */
async function processData(rootData: NodeData) {
  // Create main container frame on the Figma page
  const mainFrame = figma.createFrame();
  mainFrame.name = "Imported Component";
  mainFrame.resize(rootData.width || 400, rootData.height || 300);
  figma.currentPage.appendChild(mainFrame);
  
  // Process all top-level children
  if (rootData.children) {
    await processChildren(rootData.children, mainFrame, rootData);
  }
  
  // Focus on the created component and close plugin
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

// ============================================================================
// PLUGIN ENTRY POINT
// ============================================================================

if (DEBUG) {
  // Debug mode: Use injected sample data
  processData(debugData);
} else {
  // Production mode: Show UI for manual JSON input
  figma.showUI(__html__, { width: 400, height: 300 });

  // Handle messages from the UI
  figma.ui.onmessage = async (msg: any) => {
    if (msg.type === 'draw-json') {
      try {
        const rootData = JSON.parse(msg.jsonStr);
        await processData(rootData);
      } catch (error) {
        figma.notify('Invalid JSON data. Please check your input.');
        figma.closePlugin();
      }
    }
  };
}

