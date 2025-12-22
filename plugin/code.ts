const DEBUG = false;

// @DEBUG_DATA_INJECT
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

async function drawNode(data: NodeData, parentNode: FrameNode | PageNode): Promise<FrameNode> {
  let newNode;

  // Create frame for all elements
  newNode = figma.createFrame();
  newNode.name = data.type || "Frame";
  newNode.fills = []; // Clear default white fill
  
  // Add Background Color if visible
  if (!isTransparent(data.backgroundColor || '')) {
     const bgColor = parseColor(data.backgroundColor || '#ffffff');
     newNode.fills = [{ type: 'SOLID', color: bgColor }];
  }
  newNode.cornerRadius = data.borderRadius || 0;
  newNode.resize(data.width || 100, data.height || 100);
  
  // Enable auto layout and apply padding if present
  newNode.layoutMode = "VERTICAL";
  if (data.padding) {
    newNode.paddingTop = data.padding.top;
    newNode.paddingRight = data.padding.right;
    newNode.paddingBottom = data.padding.bottom;
    newNode.paddingLeft = data.padding.left;
    newNode.itemSpacing = 8; // Space between items
    // 6. Set alignment (optional, default is CENTER)
    newNode.primaryAxisAlignItems = "CENTER"; // Center items along primary axis
    newNode.counterAxisAlignItems = "CENTER"; // Center items along counter axis

    // 7. Make sure the frame resizes to content (hug or fill)
    newNode.counterAxisSizingMode = "AUTO"; // Or "FIXED"
    newNode.primaryAxisSizingMode = "AUTO"; // Or "FIXED"
  }
  
  // Add text if present
  if (data.text) {
    const textNode = figma.createText();
    try {
      const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
      let fontStyle = "Regular";
      
      // Map font weights to Figma font styles
      const fontWeight = data.fontWeight || "400";
      if (fontWeight === "700" || fontWeight === "bold") {
        fontStyle = "Bold";
      } else if (fontWeight === "600") {
        fontStyle = "SemiBold";
      } else if (fontWeight === "500") {
        fontStyle = "Medium";
      } else if (fontWeight === "300") {
        fontStyle = "Light";
      } else {
        fontStyle = "Regular";
      }
      
      await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
      textNode.fontName = { family: fontFamily, style: fontStyle };
      textNode.characters = data.text;
    } catch (error) {
      // If the specific font style fails, try with Regular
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
    
    // Basic Text Color
    const textColor = parseColor(data.color || '#000000');
    textNode.fills = [{ type: 'SOLID', color: textColor }];
    
    // Set text alignment based on data
    const textAlign = data.textAlign || "center";
    if (textAlign === "start" || textAlign === "left") {
      textNode.textAlignHorizontal = "LEFT";
    } else if (textAlign === "center") {
      textNode.textAlignHorizontal = "CENTER";
    } else if (textAlign === "end" || textAlign === "right") {
      textNode.textAlignHorizontal = "RIGHT";
    }
    textNode.textAlignVertical = "CENTER";
    
    // Size text to fit content with auto layout
    textNode.textAutoResize = "WIDTH_AND_HEIGHT";
    
    newNode.appendChild(textNode);
  }
  
  parentNode.appendChild(newNode);

  // Process Children
  if (data.children) {
    for (const child of data.children) {
        // Calculate relative position for Figma (Child Global - Parent Global)
        // Account for parent's padding
        const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (data.x || 0) + padding.left;
        const relativeY = (child.y || 0) - (data.y || 0) + padding.top;
        
        const childNode = await drawNode(child, newNode);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
  }
  return newNode;
}

async function processData(rootData: NodeData) {
  // Create a main container and add it to the page
  const mainFrame = figma.createFrame();
  mainFrame.name = "Imported Component";
  mainFrame.resize(rootData.width || 400, rootData.height || 300);
  figma.currentPage.appendChild(mainFrame);
  
  // Add children to the main frame
  if (rootData.children) {
    for (const child of rootData.children) {
        // Account for root padding when positioning children
        const rootPadding = rootData.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        const relativeX = (child.x || 0) - (rootData.x || 0) + rootPadding.left;
        const relativeY = (child.y || 0) - (rootData.y || 0) + rootPadding.top;
        const childNode = await drawNode(child, mainFrame);
        childNode.x = relativeX;
        childNode.y = relativeY;
    }
  }
  
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

// MAIN EXECUTION
if (DEBUG) {
  processData(debugData);
} else {
  figma.showUI(__html__, { width: 400, height: 300 });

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
