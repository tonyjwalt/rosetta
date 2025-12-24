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

// Map font weights to Figma font styles with proper fallback logic
export function getFontStyle(fontWeight: string): string {
  const weight = parseInt(fontWeight) || 400;
  const availableWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const weightMap: { [key: number]: string } = {
    100: 'Thin',
    200: 'Extra Light', 
    300: 'Light',
    400: 'Regular',
    500: 'Medium',
    600: 'Semi Bold',
    700: 'Bold',
    800: 'Extra Bold',
    900: 'Black'
  };
  
  // If exact match exists, return it
  if (weightMap[weight]) {
    return weightMap[weight];
  }
  
  let fallbackWeight: number;
  
  if (weight < 400) {
    // Look for lighter weights first (descending)
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    fallbackWeight = lighterWeights[0] || heavierWeights[0] || 400;
  } else if (weight <= 500) {
    // Look between target and 500 (ascending), then lighter (descending), then heavier
    const rangeWeights = availableWeights.filter(w => w >= weight && w <= 500).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > 500).sort((a, b) => a - b);
    fallbackWeight = rangeWeights[0] || lighterWeights[0] || heavierWeights[0] || 400;
  } else {
    // Look for heavier weights first (ascending), then lighter (descending)
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    fallbackWeight = heavierWeights[0] || lighterWeights[0] || 400;
  }
  
  return weightMap[fallbackWeight] || 'Regular';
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

/**
 * Checks if a value is a positive number (after conversion if it's a string)
 */
export function isPositiveNumber(value: number | string | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'number') return value > 0;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  }
  return false;
}

/**
 * Converts a value to number (handling string conversion)
 */
export function toNumber(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}