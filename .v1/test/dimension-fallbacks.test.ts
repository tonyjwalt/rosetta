import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Dimension Fallbacks', () => {
  it('should apply width fallback when undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.width).toBe(100);
  });

  it('should apply height fallback when undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.height).toBe(100);
  });

  it('should apply position fallbacks when undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.x).toBe(0);
    expect(result.y).toBe(0);
  });

  it('should apply border radius fallback when undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Test'
    };

    const result = preprocessData(input);
    expect(result.borderRadius).toBe(0);
  });

  it('should apply gap fallback for flex containers when undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex'
    };

    const result = preprocessData(input);
    // Flex containers get wrapped in neutral containers, so check the child
    const flexContainer = result.children && result.children[0] ? result.children[0] : result;
    expect(flexContainer.gap).toBe(0);
  });

  it('should preserve explicit zero values when node has meaningful content', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      borderRadius: 0,
      text: 'Content' // This prevents pruning
    };

    const result = preprocessData(input);
    expect(result.width).toBe(0);
    expect(result.height).toBe(0);
    expect(result.x).toBe(0);
    expect(result.y).toBe(0);
    expect(result.borderRadius).toBe(0);
  });

  it('should preserve explicit non-zero values', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 150,
      x: 10,
      y: 20,
      borderRadius: 5
    };

    const result = preprocessData(input);
    expect(result.width).toBe(200);
    expect(result.height).toBe(150);
    expect(result.x).toBe(10);
    expect(result.y).toBe(20);
    expect(result.borderRadius).toBe(5);
  });

  it('should handle null values as undefined', () => {
    const input: NodeData = {
      type: 'DIV',
      width: null as any,
      height: null as any,
      x: null as any,
      y: null as any,
      borderRadius: null as any
    };

    const result = preprocessData(input);
    expect(result.width).toBe(100);
    expect(result.height).toBe(100);
    expect(result.x).toBe(0);
    expect(result.y).toBe(0);
    expect(result.borderRadius).toBe(0);
  });
});