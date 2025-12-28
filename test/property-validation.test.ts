import { preprocessData } from '../src/preprocessor/index';

describe('Property Validation', () => {
  it('should validate and fix invalid colors', () => {
    const input = {
      type: 'DIV',
      color: 'invalid-color',
      backgroundColor: 'not-a-color',
      borderColor: 'bad-color',
      borderWidth: 2 // Need border width for border color validation
    };

    const result = preprocessData(input);
    
    expect(result.color).toBe('#000000'); // Default text color
    expect(result.backgroundColor).toBe('rgba(0, 0, 0, 0)'); // Default transparent background
    expect(result.borderColor).toBe('#000000'); // Default border color
  });

  it('should validate and clamp opacity values', () => {
    const input1 = { type: 'DIV', opacity: -0.5 };
    const input2 = { type: 'DIV', opacity: 1.5 };
    const input3 = { type: 'DIV', opacity: 'invalid' as any };

    const result1 = preprocessData(input1);
    const result2 = preprocessData(input2);
    const result3 = preprocessData(input3);
    
    expect(result1.opacity).toBe(0); // Clamped to minimum
    // Note: opacity of 1 gets cleaned up by cleanupDefaults, so it won't be present
    expect(result2.opacity).toBeUndefined(); // Clamped to maximum (1), then cleaned up
    expect(result3.opacity).toBeUndefined(); // Invalid value fallback to 1, then cleaned up
  });

  it('should validate display values', () => {
    const input = {
      type: 'DIV',
      display: 'invalid-display'
    };

    const result = preprocessData(input);
    
    expect(result.display).toBe('block'); // Fallback to block
  });

  it('should validate border style values', () => {
    const input = {
      type: 'DIV',
      borderStyle: 'invalid-style',
      borderWidth: 2
    };

    const result = preprocessData(input);
    
    expect(result.borderStyle).toBe('solid'); // Fallback to solid
  });

  it('should validate text alignment values', () => {
    const input = {
      type: 'DIV',
      textAlign: 'invalid-align'
    };

    const result = preprocessData(input);
    
    expect(result.textAlign).toBe('left'); // Fallback to left
  });

  it('should validate font weight values', () => {
    const input1 = { type: 'DIV', fontWeight: 'invalid-weight' };
    const input2 = { type: 'DIV', fontWeight: '550' }; // Should find closest valid weight

    const result1 = preprocessData(input1);
    const result2 = preprocessData(input2);
    
    expect(result1.fontWeight).toBe('400'); // Fallback to normal
    expect(result2.fontWeight).toBe('500'); // Closest valid weight (500, not 600)
  });

  it('should handle valid values without changing them', () => {
    const input = {
      type: 'DIV',
      color: '#ff0000',
      backgroundColor: 'rgba(255, 0, 0, 0.5)',
      opacity: 0.8,
      display: 'flex',
      borderStyle: 'dashed',
      borderWidth: 2, // Need border width for border style to be preserved
      textAlign: 'center',
      fontWeight: '700'
    };

    const result = preprocessData(input);
    
    expect(result.color).toBe('#ff0000');
    expect(result.backgroundColor).toBe('rgba(255, 0, 0, 0.5)');
    expect(result.opacity).toBe(0.8);
    expect(result.display).toBe('flex');
    expect(result.borderStyle).toBe('dashed');
    expect(result.textAlign).toBe('center');
    expect(result.fontWeight).toBe('700');
  });
});