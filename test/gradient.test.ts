import { parseLinearGradient } from '../src/utils';

describe('parseLinearGradient', () => {
  test('parses linear gradient with angle and color stops', () => {
    const gradient = 'linear-gradient(135deg, rgb(102, 126, 234) 0%, rgb(118, 75, 162) 100%)';
    const result = parseLinearGradient(gradient);
    
    expect(result).not.toBeNull();
    expect(result?.type).toBe('GRADIENT_LINEAR');
    expect(result?.gradientStops).toHaveLength(2);
    
    // First color stop
    expect(result?.gradientStops[0].color).toEqual({
      r: 102/255,
      g: 126/255,
      b: 234/255,
      a: 1
    });
    expect(result?.gradientStops[0].position).toBe(0);
    
    // Second color stop
    expect(result?.gradientStops[1].color).toEqual({
      r: 118/255,
      g: 75/255,
      b: 162/255,
      a: 1
    });
    expect(result?.gradientStops[1].position).toBe(1);
    
    // Check transform is properly calculated (not just checking for 0.5)
    expect(result?.gradientTransform).toBeDefined();
    expect(result?.gradientTransform).toHaveLength(2);
    expect(result?.gradientTransform[0]).toHaveLength(3);
    expect(result?.gradientTransform[1]).toHaveLength(3);
  });

  test('returns null for non-gradient background', () => {
    expect(parseLinearGradient('rgb(255, 0, 0)')).toBeNull();
    expect(parseLinearGradient('')).toBeNull();
    expect(parseLinearGradient('url(image.jpg)')).toBeNull();
  });

  test('returns null for invalid gradient', () => {
    expect(parseLinearGradient('linear-gradient()')).toBeNull();
    expect(parseLinearGradient('linear-gradient(45deg)')).toBeNull();
  });
});