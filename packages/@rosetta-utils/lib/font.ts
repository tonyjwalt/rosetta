/**
 * @fileoverview Font utilities (weight mapping, style conversion)
 * @module @rosetta/utils/font
 */

/** Map font weights to Figma font styles with proper fallback logic */
export function getFontStyle(fontWeight: string): string {
  const weight = parseInt(fontWeight) || 400;
  const availableWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
  const weightMap: Record<number, string> = {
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
  
  if (weightMap[weight]) {
    return weightMap[weight];
  }
  
  let fallbackWeight: number;
  
  if (weight < 400) {
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    fallbackWeight = lighterWeights[0] || heavierWeights[0] || 400;
  } else if (weight <= 500) {
    const rangeWeights = availableWeights.filter(w => w >= weight && w <= 500).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    const heavierWeights = availableWeights.filter(w => w > 500).sort((a, b) => a - b);
    fallbackWeight = rangeWeights[0] || lighterWeights[0] || heavierWeights[0] || 400;
  } else {
    const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
    const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
    fallbackWeight = heavierWeights[0] || lighterWeights[0] || 400;
  }
  
  return weightMap[fallbackWeight] || 'Regular';
}

/** Parses font-family string into fallback chain array */
export function parseFontFallbackChain(fontFamily: string): string[] {
  const fonts = fontFamily
    .split(',')
    .map(font => font.trim().replace(/[\"']/g, ''))
    .filter(font => font.length > 0);
  
  const fallbackChain: string[] = [];
  
  for (const font of fonts) {
    if (font === 'sans-serif' || font === 'system-ui') {
      fallbackChain.push('Inter');
    } else if (font === 'serif' || font === 'ui-serif') {
      fallbackChain.push('Times');
    } else if (font === 'monospace' || font === 'ui-monospace') {
      fallbackChain.push('Monaco');
    } else if (font === 'cursive') {
      fallbackChain.push('Apple Chancery');
    } else if (font === 'fantasy') {
      fallbackChain.push('Papyrus');
    } else {
      fallbackChain.push(font);
    }
  }
  
  if (fallbackChain.indexOf('Inter') === -1) {
    fallbackChain.push('Inter');
  }
  
  return fallbackChain;
}
