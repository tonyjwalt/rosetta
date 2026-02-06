/**
 * @fileoverview CSS property validation utilities
 * @module @rosetta/utils/validation
 */

/** Validates a color string and returns a fallback if invalid */
export function validateColor(color: string | undefined, fallback: string = '#000000'): string {
  if (!color) return fallback;
  const colorRegex = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent|[a-zA-Z]+)$/;
  return colorRegex.test(color.trim()) ? color : fallback;
}

/** Validates opacity value and clamps to valid range */
export function validateOpacity(opacity: number | string | undefined): number {
  if (opacity === undefined || opacity === null) return 1;
  const num = typeof opacity === 'string' ? parseFloat(opacity) : opacity;
  if (isNaN(num)) return 1;
  return Math.max(0, Math.min(1, num));
}

/** Validates display value against allowed CSS display values */
export function validateDisplay(display: string | undefined): string {
  if (!display) return 'block';
  const validDisplays = [
    'block', 'flex', 'inline', 'inline-block', 'grid', 'none',
    'table', 'table-row', 'table-cell', 'list-item', 'inline-table',
    'table-caption', 'table-header-group', 'table-row-group', 'table-footer-group'
  ];
  return validDisplays.includes(display) ? display : 'block';
}

/** Validates border style against allowed CSS border-style values */
export function validateBorderStyle(borderStyle: string | undefined): string {
  if (!borderStyle) return 'solid';
  const validStyles = ['solid', 'dashed', 'dotted', 'double', 'none', 'hidden'];
  return validStyles.includes(borderStyle) ? borderStyle : 'solid';
}

/** Validates text-align value against allowed CSS text-align values */
export function validateTextAlign(textAlign: string | undefined): string {
  if (!textAlign) return 'left';
  const validAligns = ['left', 'center', 'right', 'justify', 'start', 'end'];
  return validAligns.includes(textAlign) ? textAlign : 'left';
}

/** Validates font-weight value */
export function validateFontWeight(fontWeight: string | number | undefined): string {
  if (!fontWeight) return '400';
  const weight = String(fontWeight);
  const validWeights = ['100', '200', '300', '400', '500', '600', '700', '800', '900', 'normal', 'bold'];
  if (validWeights.includes(weight)) {
    return weight === 'normal' ? '400' : weight === 'bold' ? '700' : weight;
  }
  const num = parseInt(weight);
  if (!isNaN(num)) {
    const weights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
    const closest = weights.reduce((prev, curr) => 
      Math.abs(curr - num) < Math.abs(prev - num) ? curr : prev
    );
    return String(closest);
  }
  return '400';
}
