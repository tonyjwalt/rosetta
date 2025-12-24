import { parseColor, isTransparent, getFontStyle, parseBoxShadow } from '../src/utils';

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

  test('handles weights less than 400 (fallback to lighter first)', () => {
    expect(getFontStyle('350')).toBe('Light'); // Falls back to 300
    expect(getFontStyle('250')).toBe('Extra Light'); // Falls back to 200
    expect(getFontStyle('150')).toBe('Thin'); // Falls back to 100
    expect(getFontStyle('50')).toBe('Thin'); // No lighter available, falls back to 100 (closest heavier)
  });

  test('handles weights between 400-500 (fallback to 400-500 range first)', () => {
    expect(getFontStyle('450')).toBe('Medium'); // Falls back to 500
    expect(getFontStyle('475')).toBe('Medium'); // Falls back to 500
  });

  test('handles weights greater than 500 (fallback to heavier first)', () => {
    expect(getFontStyle('550')).toBe('Semi Bold'); // Falls back to 600
    expect(getFontStyle('650')).toBe('Bold'); // Falls back to 700
    expect(getFontStyle('750')).toBe('Extra Bold'); // Falls back to 800
    expect(getFontStyle('850')).toBe('Black'); // Falls back to 900
    expect(getFontStyle('950')).toBe('Black'); // Falls back to 900 (highest available)
  });

  test('handles invalid weights', () => {
    expect(getFontStyle('invalid')).toBe('Regular');
    expect(getFontStyle('')).toBe('Regular');
    expect(getFontStyle('bold')).toBe('Regular'); // Non-numeric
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

  test('parses box shadow without spread', () => {
    const result = parseBoxShadow('rgba(255, 0, 0, 0.5) 2px 8px 12px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 1, g: 0, b: 0, a: 0.5 },
      offset: { x: 2, y: 8 },
      radius: 12,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('handles rgb colors (no alpha)', () => {
    const result = parseBoxShadow('rgb(128, 128, 128) 1px 2px 3px 4px');
    const shadow = result[0] as any;
    expect(shadow.color).toEqual({ r: 128/255, g: 128/255, b: 128/255, a: 1 });
  });

  test('returns empty array for invalid shadow', () => {
    expect(parseBoxShadow('invalid')).toEqual([]);
    expect(parseBoxShadow('')).toEqual([]);
    expect(parseBoxShadow('none')).toEqual([]);
  });
});