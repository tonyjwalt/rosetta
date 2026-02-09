import { parseColor, isTransparent, getFontStyle, parseBoxShadow, parseTextShadow, validateFontAvailability } from '../src/utils';

// Mock figma API for testing
const mockFigma = {
  loadFontAsync: jest.fn()
};

// Make figma available globally for tests
(global as any).figma = mockFigma;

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

describe('parseTextShadow', () => {
  test('parses basic text shadow with rgba', () => {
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

  test('parses text shadow with rgb (no alpha)', () => {
    const result = parseTextShadow('rgb(128, 128, 128) 1px 3px 5px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 128/255, g: 128/255, b: 128/255, a: 1 },
      offset: { x: 1, y: 3 },
      radius: 5,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('parses text shadow with negative offsets', () => {
    const result = parseTextShadow('rgba(255, 0, 0, 0.5) -2px -1px 3px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 1, g: 0, b: 0, a: 0.5 },
      offset: { x: -2, y: -1 },
      radius: 3,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('parses text shadow with zero blur', () => {
    const result = parseTextShadow('rgba(0, 0, 0, 1) 1px 1px 0px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 1 },
      offset: { x: 1, y: 1 },
      radius: 0,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('returns empty array for invalid text shadow', () => {
    expect(parseTextShadow('invalid')).toEqual([]);
    expect(parseTextShadow('')).toEqual([]);
    expect(parseTextShadow('none')).toEqual([]);
    expect(parseTextShadow('rgba(0, 0, 0) missing-values')).toEqual([]);
  });

  test('handles decimal values', () => {
    const result = parseTextShadow('rgba(0, 0, 0, 0.3) 1.5px 2.7px 4.2px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.3 },
      offset: { x: 1.5, y: 2.7 },
      radius: 4.2,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });

  test('handles alpha value of 0', () => {
    const result = parseTextShadow('rgba(255, 255, 255, 0) 1px 1px 2px');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'DROP_SHADOW',
      color: { r: 1, g: 1, b: 1, a: 0 },
      offset: { x: 1, y: 1 },
      radius: 2,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL'
    });
  });
});

describe('validateFontAvailability', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns first available font from fallback chain', async () => {
    // Mock successful font loading for Arial
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Arial' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('Arial, sans-serif', '400');
    expect(result).toEqual({ family: 'Arial', style: 'Regular', fallbackUsed: false });
    expect(mockFigma.loadFontAsync).toHaveBeenCalledWith({ family: 'Arial', style: 'Regular' });
  });

  test('falls back to Inter when primary font unavailable', async () => {
    // Mock font loading failure for primary font, success for Inter
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Inter' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('CustomFont, sans-serif', '400');
    expect(result).toEqual({ family: 'Inter', style: 'Regular', fallbackUsed: true });
  });

  test('handles font weight styles correctly', async () => {
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Arial' && style === 'Bold') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('Arial', '700');
    expect(result).toEqual({ family: 'Arial', style: 'Bold', fallbackUsed: false });
    expect(mockFigma.loadFontAsync).toHaveBeenCalledWith({ family: 'Arial', style: 'Bold' });
  });

  test('processes generic font families correctly', async () => {
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Times' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('serif', '400');
    expect(result).toEqual({ family: 'Times', style: 'Regular', fallbackUsed: false });
  });

  test('handles monospace fonts', async () => {
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Monaco' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('monospace', '400');
    expect(result).toEqual({ family: 'Monaco', style: 'Regular', fallbackUsed: false });
  });

  test('always falls back to Inter Regular as final fallback', async () => {
    // Mock all fonts as unavailable except final Inter Regular fallback
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Inter' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('NonExistentFont', '400');
    expect(result).toEqual({ family: 'Inter', style: 'Regular', fallbackUsed: true });
  });

  test('handles complex font family strings', async () => {
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Helvetica Neue' && style === 'Light') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('"Helvetica Neue", Arial, sans-serif', '300');
    expect(result).toEqual({ family: 'Helvetica Neue', style: 'Light', fallbackUsed: false });
  });

  test('uses cache for performance optimization', async () => {
    // First call should load font
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Arial' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result1 = await validateFontAvailability('Arial', '400');
    expect(result1).toEqual({ family: 'Arial', style: 'Regular', fallbackUsed: false });
    
    // Second call should use cache (no additional loadFontAsync calls)
    const callCountAfterFirst = mockFigma.loadFontAsync.mock.calls.length;
    const result2 = await validateFontAvailability('Arial', '400');
    expect(result2).toEqual({ family: 'Arial', style: 'Regular', fallbackUsed: false });
    expect(mockFigma.loadFontAsync.mock.calls.length).toBe(callCountAfterFirst);
  });

  test('handles extended generic font families', async () => {
    mockFigma.loadFontAsync.mockImplementation(({ family, style }) => {
      if (family === 'Inter' && style === 'Regular') {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Font not available'));
    });

    const result = await validateFontAvailability('system-ui', '400');
    expect(result).toEqual({ family: 'Inter', style: 'Regular', fallbackUsed: false });
  });
});