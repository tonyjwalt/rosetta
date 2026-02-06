/**
 * @fileoverview Shadow parsing utilities (box-shadow, text-shadow)
 * @module @rosetta/utils/shadow
 */

import { parseColor } from './color';

interface Effect {
  type: 'DROP_SHADOW';
  color: { r: number; g: number; b: number; a: number };
  offset: { x: number; y: number };
  radius: number;
  spread: number;
  visible: boolean;
  blendMode: 'NORMAL';
}

/** Parse CSS box-shadow to Figma effects */
export function parseBoxShadow(boxShadow: string): Effect[] {
  if (!boxShadow || boxShadow === 'none') return [];
  
  const match = boxShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px(?:\s+([\d.-]+)px)?/);
  if (!match) return [];
  
  const [, colorStr, offsetX, offsetY, blur, spread] = match;
  const color = parseColor(colorStr);
  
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

/** Parse CSS text-shadow to Figma effects */
export function parseTextShadow(textShadow: string): Effect[] {
  if (!textShadow || textShadow === 'none') return [];
  
  const match = textShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px/);
  if (!match) return [];
  
  const [, colorStr, offsetX, offsetY, blur] = match;
  const color = parseColor(colorStr);
  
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
    spread: 0,
    visible: true,
    blendMode: 'NORMAL'
  }];
}
