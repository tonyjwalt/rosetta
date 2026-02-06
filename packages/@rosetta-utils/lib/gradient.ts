/**
 * @fileoverview Gradient parsing utilities (linear-gradient, radial-gradient)
 * @module @rosetta/utils/gradient
 */

import { parseColor } from './color';

type Transform = [[number, number, number], [number, number, number]];

interface ColorStop {
  color: { r: number; g: number; b: number; a: number };
  position: number;
}

interface GradientPaint {
  type: 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL';
  gradientTransform: Transform;
  gradientStops: ColorStop[];
}

/** Parse CSS linear-gradient to Figma gradient fill */
export function parseLinearGradient(backgroundImage: string): GradientPaint | null {
  if (!backgroundImage || !backgroundImage.includes('linear-gradient')) {
    return null;
  }
  
  const gradientContent = extractGradientContent(backgroundImage, 'linear-gradient');
  if (!gradientContent) return null;
  
  const parts = splitGradientParts(gradientContent);
  if (parts.length < 3) return null;
  
  const angle = parseGradientAngle(parts[0]);
  const transform = calculateLinearGradientTransform(angle);
  const gradientStops = parseColorStops(parts.slice(1));
  
  if (gradientStops.length < 2) return null;
  
  return {
    type: 'GRADIENT_LINEAR',
    gradientTransform: transform,
    gradientStops
  };
}

/** Parse CSS radial-gradient to Figma gradient fill */
export function parseRadialGradient(backgroundImage: string): GradientPaint | null {
  if (!backgroundImage || !backgroundImage.includes('radial-gradient')) {
    return null;
  }
  
  const gradientContent = extractGradientContent(backgroundImage, 'radial-gradient');
  if (!gradientContent) return null;
  
  const parts = splitGradientParts(gradientContent);
  if (parts.length < 2) return null;
  
  const colorStartIndex = parts[0] && (parts[0].includes('circle') || parts[0].includes('ellipse')) ? 1 : 0;
  const gradientStops = parseColorStops(parts.slice(colorStartIndex));
  
  if (gradientStops.length < 2) return null;
  
  return {
    type: 'GRADIENT_RADIAL',
    gradientTransform: [[1, 0, 0], [0, 1, 0]],
    gradientStops
  };
}

function extractGradientContent(backgroundImage: string, gradientType: string): string | null {
  const startIndex = backgroundImage.indexOf(`${gradientType}(`);
  if (startIndex === -1) return null;
  
  const prefixLength = gradientType.length + 1;
  let parenCount = 0;
  let endIndex = -1;
  
  for (let i = startIndex + prefixLength; i < backgroundImage.length; i++) {
    if (backgroundImage[i] === '(') parenCount++;
    if (backgroundImage[i] === ')') {
      if (parenCount === 0) {
        endIndex = i;
        break;
      }
      parenCount--;
    }
  }
  
  return endIndex === -1 ? null : backgroundImage.substring(startIndex + prefixLength, endIndex);
}

function splitGradientParts(gradientContent: string): string[] {
  const parts: string[] = [];
  let current = '';
  let parenCount = 0;
  
  for (let i = 0; i < gradientContent.length; i++) {
    const char = gradientContent[i];
    if (char === '(') parenCount++;
    if (char === ')') parenCount--;
    
    if (char === ',' && parenCount === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseGradientAngle(angleStr: string): number {
  if (!angleStr.includes('deg')) return 0;
  return parseFloat(angleStr) || 0;
}

function calculateLinearGradientTransform(angle: number): Transform {
  const cartesianRadians = (90 - angle) * Math.PI / 180;
  const cos = Math.cos(cartesianRadians);
  const sin = Math.sin(cartesianRadians);
  
  return [
    [cos, -sin, 0.5 - 0.5 * cos + 0.5 * sin],
    [sin, cos, 0.5 - 0.5 * sin - 0.5 * cos]
  ];
}

function parseColorStops(colorParts: string[]): ColorStop[] {
  const gradientStops: ColorStop[] = [];
  
  for (const colorStop of colorParts) {
    const colorMatch = colorStop.trim().match(/(rgb\([^)]+\))\s+(\d+)%/);
    if (colorMatch) {
      const [, colorStr, positionStr] = colorMatch;
      const color = parseColor(colorStr);
      const position = parseFloat(positionStr) / 100;
      
      gradientStops.push({
        color: { ...color, a: 1 },
        position
      });
    }
  }
  
  return gradientStops;
}
