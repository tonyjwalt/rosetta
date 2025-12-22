const DEBUG = true;

const debugData: NodeData = {
  "type": "DIV",
  "x": 40,
  "y": 171.875,
  "width": 551,
  "height": 53,
  "backgroundColor": "rgba(0, 0, 0, 0)",
  "borderRadius": 0,
  "opacity": 1,
  "children": [
      {
          "type": "BUTTON",
          "x": 40,
          "y": 171.875,
          "width": 119.1171875,
          "height": 53,
          "backgroundColor": "rgb(0, 122, 255)",
          "borderRadius": 8,
          "opacity": 1,
          "children": [],
          "text": "Small Primary",
          "color": "rgb(255, 255, 255)",
          "fontSize": 14,
          "fontFamily": "Arial",
          "fontWeight": "500",
          "textAlign": "center"
      },
      {
          "type": "BUTTON",
          "x": 175.1171875,
          "y": 171.875,
          "width": 164.4609375,
          "height": 53,
          "backgroundColor": "rgb(0, 122, 255)",
          "borderRadius": 8,
          "opacity": 1,
          "children": [],
          "text": "Medium Primary",
          "color": "rgb(255, 255, 255)",
          "fontSize": 16,
          "fontFamily": "Arial",
          "fontWeight": "500",
          "textAlign": "center"
      },
      {
          "type": "BUTTON",
          "x": 355.578125,
          "y": 171.875,
          "width": 177.0390625,
          "height": 53,
          "backgroundColor": "rgb(0, 122, 255)",
          "borderRadius": 8,
          "opacity": 1,
          "children": [],
          "text": "Large Primary",
          "color": "rgb(255, 255, 255)",
          "fontSize": 18,
          "fontFamily": "Arial",
          "fontWeight": "500",
          "textAlign": "center"
      }
  ]
};

interface NodeData {
  type?: string;
  text?: string;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: string;
  fontSize?: number;
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  opacity?: number;
  textAlign?: string;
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
  newNode.fills = []; // Clear default white fill
  
  // Add Background Color if visible
  if (!isTransparent(data.backgroundColor || '')) {
     const bgColor = parseColor(data.backgroundColor || '#ffffff');
     newNode.fills = [{ type: 'SOLID', color: bgColor }];
  }
  newNode.cornerRadius = data.borderRadius || 0;
  newNode.resize(data.width || 100, data.height || 100);
  
  // Add text if present
  if (data.text) {
    const textNode = figma.createText();
    try {
      const fontFamily = data.fontFamily || "Inter";
      const fontStyle = data.fontStyle || "Regular";
      await figma.loadFontAsync({ family: fontFamily, style: fontStyle });
      textNode.characters = data.text;
    } catch {
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      textNode.characters = data.text;
    }
    textNode.fontSize = data.fontSize || 16;
    
    // Basic Text Color
    const textColor = parseColor(data.color || '#000000');
    textNode.fills = [{ type: 'SOLID', color: textColor }];
    
    // Center text in frame
    textNode.resize(data.width || 100, data.fontSize || 16);
    textNode.x = 0;
    textNode.y = ((data.height || 100) - (data.fontSize || 16)) / 2;
    
    newNode.appendChild(textNode);
  }
  
  parentNode.appendChild(newNode);

  // Process Children
  if (data.children) {
    for (const child of data.children) {
        // Calculate relative position for Figma (Child Global - Parent Global)
        const relativeX = (child.x || 0) - (data.x || 0);
        const relativeY = (child.y || 0) - (data.y || 0);
        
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
        const relativeX = (child.x || 0) - (rootData.x || 0);
        const relativeY = (child.y || 0) - (rootData.y || 0);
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
