// Debug mode - set to true to use sample data, false to show UI
const DEBUG = true;

// @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build
const debugData: NodeData = {};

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

function applyAutoLayout(frame: FrameNode, data: NodeData): void {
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

/**
 * Recursively creates Figma nodes from JSON data
 * @param data - The node data to convert
 * @param parentNode - The parent Figma node to append to
 * @returns Promise<FrameNode> - The created Figma frame
 */
async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  // Create the base frame with styling (background, size, etc.)
  const newNode = await createFrame(data);
  
  // Apply auto layout and padding if specified
  applyAutoLayout(newNode, data);
  
  // Add text content if this node has text
  if (data.text) {
    const textNode = await createTextNode(data);
    newNode.appendChild(textNode);
  }
  
  // Add this node to its parent
  parentNode.appendChild(newNode);

  // Recursively process child nodes
  if (data.children) {
    for (const child of data.children) {
        // Calculate child position relative to parent, accounting for padding
        const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (data.x || 0) + padding.left;
        const relativeY = (child.y || 0) - (data.y || 0) + padding.top;
        
        // Create child node and position it
        const childNode = await drawNode(child, newNode);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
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
    for (const child of rootData.children) {
        // Calculate position relative to root, accounting for root padding
        const rootPadding = rootData.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (rootData.x || 0) + rootPadding.left;
        const relativeY = (child.y || 0) - (rootData.y || 0) + rootPadding.top;
        
        // Create and position child node
        const childNode = await drawNode(child, mainFrame);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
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
