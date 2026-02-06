import { describe, test, expect } from 'bun:test';
import { parseColor, isTransparent } from '../color';
import { getFontStyle, parseFontFallbackChain } from '../font';
import { parseLinearGradient, parseRadialGradient } from '../gradient';
import { isPositiveNumber, toNumber } from '../number';
import { parseBoxShadow, parseTextShadow } from '../shadow';
import { validateColor, validateOpacity, validateDisplay, validateBorderStyle, validateTextAlign, validateFontWeight } from '../validation';
import { needsNeutralWrapper, createNeutralWrapper } from '../wrapper';

describe('parseColor', () => {
  test('parses hex colors', () => {
    expect(parseColor('#ff0000')).toEqual({ r: 1, g: 0, b: 0 });
    expect(parseColor('#00ff00')).toEqual({ r: 0, g: 1, b: 0 });
    expect(parseColor('#0000ff')).toEqual({ r: 0, g: 0, b: 1 });
  });

  test('parses rgb colors', () => {
    expect(parseColor('rgb(255, 0, 0)')).toEqual({ r: 1, g: 0, b: 0 });
    expect(parseColor('rgb(0, 255, 0)')).toEqual({ r: 0, g: 1, b: 0 });
    expect(parseColor('rgb(0, 0, 255)')).toEqual({ r: 0, g: 0, b: 1 });
  });

  test('handles invalid colors', () => {
    expect(parseColor('invalid')).toEqual({ r: 1, g: 1, b: 1 });
    expect(parseColor('')).toEqual({ r: 1, g: 1, b: 1 });
  });
});

describe('isTransparent', () => {
  test('detects transparent colors', () => {
    expect(isTransparent('transparent')).toBe(true);
    expect(isTransparent('rgba(0, 0, 0, 0)')).toBe(true);
    expect(isTransparent('rgba(220, 129, 19, 0)')).toBe(true);
    expect(isTransparent('')).toBe(true);
  });

  test('detects opaque colors', () => {
    expect(isTransparent('#ff0000')).toBe(false);
    expect(isTransparent('rgb(255, 0, 0)')).toBe(false);
    expect(isTransparent('rgba(255, 0, 0, 1)')).toBe(false);
    expect(isTransparent('rgba(255, 0, 0, .5)')).toBe(false);
  });
});

describe('getFontStyle', () => {
  test('maps exact font weights correctly', () => {
    expect(getFontStyle('100')).toBe('Thin');
    expect(getFontStyle('200')).toBe('Extra Light');
    expect(getFontStyle('300')).toBe('Light');
    expect(getFontStyle('400')).toBe('Regular');
    expect(getFontStyle('500')).toBe('Medium');
    expect(getFontStyle('600')).toBe('Semi Bold');
    expect(getFontStyle('700')).toBe('Bold');
    expect(getFontStyle('800')).toBe('Extra Bold');
    expect(getFontStyle('900')).toBe('Black');
  });

  test('handles invalid weights', () => {
    expect(getFontStyle('invalid')).toBe('Regular');
    expect(getFontStyle('')).toBe('Regular');
  });
});

describe('parseFontFallbackChain', () => {
  test('parses font family string into array', () => {
    // sans-serif gets converted to Inter, Inter is added only if not already present
    expect(parseFontFallbackChain('Arial, sans-serif')).toEqual(['Arial', 'Inter']);
    expect(parseFontFallbackChain('"Helvetica Neue", Arial')).toEqual(['Helvetica Neue', 'Arial', 'Inter']);
  });
});

describe('parseBoxShadow', () => {
  test('parses basic box shadow', () => {
    const result = parseBoxShadow('rgba(0, 0, 0, 0.1) 0px 4px 16px 0px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.1 },
      offset: { x: 0, y: 4 },
      radius: 16,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('returns empty array for invalid shadow', () => {
    expect(parseBoxShadow('invalid')).toEqual([]);
    expect(parseBoxShadow('')).toEqual([]);
    expect(parseBoxShadow('none')).toEqual([]);
  });
});

describe('parseTextShadow', () => {
  test('parses basic text shadow', () => {
    const result = parseTextShadow('rgba(0, 0, 0, 0.7) 2px 2px 4px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.7 },
      offset: { x: 2, y: 2 },
      radius: 4,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('returns empty array for invalid text shadow', () => {
    expect(parseTextShadow('invalid')).toEqual([]);
    expect(parseTextShadow('')).toEqual([]);
    expect(parseTextShadow('none')).toEqual([]);
  });
});

describe('parseLinearGradient', () => {
  test('parses linear gradient with angle and color stops', () => {
    const gradient = 'linear-gradient(135deg, rgb(102, 126, 234) 0%, rgb(118, 75, 162) 100%)';
    const result = parseLinearGradient(gradient);
    
    expect(result).not.toBeNull();
    expect(result?.type).toBe('GRADIENT_LINEAR');
    expect(result?.gradientStops).toHaveLength(2);
  });

  test('returns null for non-gradient background', () => {
    expect(parseLinearGradient('rgb(255, 0, 0)')).toBeNull();
    expect(parseLinearGradient('')).toBeNull();
  });
});

describe('parseRadialGradient', () => {
  test('parses radial gradient', () => {
    const gradient = 'radial-gradient(circle, rgb(255, 0, 0) 0%, rgb(0, 0, 255) 100%)';
    const result = parseRadialGradient(gradient);
    
    expect(result).not.toBeNull();
    expect(result?.type).toBe('GRADIENT_RADIAL');
  });

  test('returns null for non-gradient', () => {
    expect(parseRadialGradient('rgb(255, 0, 0)')).toBeNull();
  });
});

describe('isPositiveNumber', () => {
  test('returns true for positive numbers', () => {
    expect(isPositiveNumber(1)).toBe(true);
    expect(isPositiveNumber(100)).toBe(true);
    expect(isPositiveNumber(0.5)).toBe(true);
  });

  test('returns false for zero and negative', () => {
    expect(isPositiveNumber(0)).toBe(false);
    expect(isPositiveNumber(-1)).toBe(false);
  });

  test('handles string numbers', () => {
    expect(isPositiveNumber('10')).toBe(true);
    expect(isPositiveNumber('0')).toBe(false);
  });
});

describe('toNumber', () => {
  test('converts strings to numbers', () => {
    expect(toNumber('10')).toBe(10);
    expect(toNumber('10.5')).toBe(10.5);
  });

  test('returns numbers as-is', () => {
    expect(toNumber(10)).toBe(10);
  });

  test('returns default for invalid', () => {
    expect(toNumber('invalid')).toBe(0);
    expect(toNumber(undefined)).toBe(0);
  });
});

describe('validation functions', () => {
  test('validateColor returns fallback for invalid', () => {
    expect(validateColor('#ff0000')).toBe('#ff0000');
    expect(validateColor('invalid-color', '#000')).toBe('#000');
  });

  test('validateOpacity clamps to 0-1', () => {
    expect(validateOpacity(0.5)).toBe(0.5);
    expect(validateOpacity(2)).toBe(1);
    expect(validateOpacity(-1)).toBe(0);
  });

  test('validateDisplay returns valid display or block', () => {
    expect(validateDisplay('flex')).toBe('flex');
    expect(validateDisplay('invalid')).toBe('block');
  });

  test('validateBorderStyle returns valid style or solid', () => {
    expect(validateBorderStyle('dashed')).toBe('dashed');
    expect(validateBorderStyle('invalid')).toBe('solid');
  });

  test('validateTextAlign returns valid align or left', () => {
    expect(validateTextAlign('center')).toBe('center');
    expect(validateTextAlign('invalid')).toBe('left');
  });

  test('validateFontWeight normalizes weights', () => {
    expect(validateFontWeight('400')).toBe('400');
    expect(validateFontWeight('normal')).toBe('400');
    expect(validateFontWeight('bold')).toBe('700');
  });
});

describe('wrapper utilities', () => {
  test('needsNeutralWrapper detects layout context', () => {
    expect(needsNeutralWrapper({ display: 'flex' })).toBe(true);
    expect(needsNeutralWrapper({ display: 'grid' })).toBe(true);
    expect(needsNeutralWrapper({ display: 'block' })).toBe(false);
  });

  test('needsNeutralWrapper detects positioning context', () => {
    expect(needsNeutralWrapper({ position: 'absolute' })).toBe(true);
    expect(needsNeutralWrapper({ position: 'fixed' })).toBe(true);
    expect(needsNeutralWrapper({ position: 'static' })).toBe(false);
  });

  test('createNeutralWrapper wraps node data', () => {
    const original = { display: 'flex', width: 100, height: 50 };
    const wrapped = createNeutralWrapper(original);
    
    expect(wrapped.nodeId).toBe('neutral-root-container');
    expect(wrapped.children).toHaveLength(1);
    expect(wrapped.children![0].display).toBe('flex');
  });
});
