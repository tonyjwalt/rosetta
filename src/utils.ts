// Helper to check if color is transparent
export function isTransparent(colorString: string): boolean {
  if (!colorString) return true;
  return colorString === 'transparent' || 
         colorString === 'rgba(0, 0, 0, 0)' ||
         colorString.includes('rgba') && colorString.includes(', 0)');
}

// Helper to convert color strings to Figma RGB {r:1, g:0, b:0}
export function parseColor(colorString: string) {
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
export function getFontStyle(fontWeight: string): string {
  if (fontWeight === "700" || fontWeight === "bold") {
    return "Bold";
  } else if (fontWeight === "600") {
    return "Semi Bold";
  } else if (fontWeight === "500") {
    return "Medium";
  } else if (fontWeight === "300") {
    return "Light";
  } else {
    return "Regular";
  }
}

// Parse CSS box-shadow to Figma effects
export function parseBoxShadow(boxShadow: string): Effect[] {
  if (!boxShadow || boxShadow === 'none') return [];
  
  // Simple parser for basic box-shadow: "rgba(0, 0, 0, 0.1) 0px 4px 16px 0px"
  const match = boxShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px(?:\s+([\d.-]+)px)?/);
  
  if (!match) return [];
  
  const [, colorStr, offsetX, offsetY, blur, spread] = match;
  const color = parseColor(colorStr);
  
  // Extract alpha from rgba if present
  let alpha = 1;
  const alphaMatch = colorStr.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);
  if (alphaMatch) {
    alpha = parseFloat(alphaMatch[1]);
  }
  
  return [{
    type: 'DROP_SHADOW',
    color: { ...color, a: alpha },
    offset: { x: parseFloat(offsetX), y: parseFloat(offsetY) },
    radius: parseFloat(blur),
    spread: spread ? parseFloat(spread) : 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
}