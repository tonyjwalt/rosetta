import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Bounds Validation', () => {
  it('should correct negative width values', () => {
    const input: NodeData = {
      type: 'DIV',
      width: -50,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.width).toBe(100); // Default fallback
  });

  it('should correct extremely large width values', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 50000,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.width).toBe(100); // Default fallback
  });

  it('should correct negative height values', () => {
    const input: NodeData = {
      type: 'DIV',
      height: -100,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.height).toBe(100); // Default fallback
  });

  it('should correct out-of-bounds positions', () => {
    const input: NodeData = {
      type: 'DIV',
      x: -100000,
      y: 100000,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.x).toBe(0); // Default fallback
    expect(result.y).toBe(0); // Default fallback
  });

  it('should correct invalid font sizes', () => {
    const input: NodeData = {
      type: 'DIV',
      fontSize: 0,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.fontSize).toBe(16); // Default fallback
  });

  it('should correct extremely large font sizes', () => {
    const input: NodeData = {
      type: 'DIV',
      fontSize: 1000,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.fontSize).toBe(16); // Default fallback
  });

  it('should preserve valid values within bounds', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 150,
      x: 10,
      y: 20,
      fontSize: 24,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.width).toBe(200);
    expect(result.height).toBe(150);
    expect(result.x).toBe(10);
    expect(result.y).toBe(20);
    expect(result.fontSize).toBe(24);
  });

  it('should allow zero dimensions (edge case)', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 0,
      height: 0,
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.width).toBe(0); // Zero should be preserved
    expect(result.height).toBe(0); // Zero should be preserved
  });

  it('should validate bounds recursively in children', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 300,
      height: 200,
      children: [
        {
          type: 'DIV',
          width: -50, // Invalid
          height: 50000, // Invalid
          fontSize: 0, // Invalid
          text: 'Child'
        }
      ]
    };

    const result = preprocessData(input);
    expect(result.children![0].width).toBe(100); // Corrected
    expect(result.children![0].height).toBe(100); // Corrected
    expect(result.children![0].fontSize).toBe(16); // Corrected
  });
});