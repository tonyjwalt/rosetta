import { describe, test, expect } from 'bun:test';
import { preprocessData } from '../index';
import type { NodeData } from '@rosetta/types';

describe('preprocessData', () => {
  test('generates layer names for text nodes', () => {
    const input: NodeData = {
      tag: 'DIV',
      text: 'Hello World',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Hello World');
  });

  test('generates layer names for flex containers', () => {
    const input: NodeData = {
      tag: 'DIV',
      display: 'flex',
      flexDirection: 'column',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    // Flex containers get neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].name).toBe('Column Container');
  });

  test('parses font fallback chain during preprocessing', () => {
    const input: NodeData = {
      tag: 'DIV',
      text: 'Hello World',
      fontFamily: 'Arial, sans-serif',
      fontWeight: '400',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.fontFallbackChain).toEqual(['Arial', 'Inter']);
  });

  test('normalizes relative positioning without offsets', () => {
    const input: NodeData = {
      tag: 'DIV',
      position: 'relative',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('static');
  });

  test('preserves relative positioning with offsets', () => {
    const input: NodeData = {
      tag: 'DIV',
      position: 'relative',
      top: 10,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('relative');
    expect(result.top).toBe(10);
  });

  test('converts overflow hidden to clipsContent', () => {
    const input: NodeData = {
      tag: 'DIV',
      overflow: 'hidden',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.clipsContent).toBe(true);
    expect(result.overflow).toBeUndefined();
  });

  test('resolves flex vs float conflicts', () => {
    const input: NodeData = {
      tag: 'DIV',
      display: 'flex',
      float: 'left',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    // Flex containers get neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].display).toBe('flex');
    expect(result.children![0].float).toBeUndefined();
  });

  test('applies default values for missing properties', () => {
    const input: NodeData = {
      tag: 'DIV',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.display).toBe('block');
    expect(result.fontFamily).toBe('Inter');
    expect(result.fontSize).toBe(16);
  });

  test('validates opacity is preserved when valid', () => {
    const input: NodeData = {
      tag: 'DIV',
      opacity: 0.5,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.opacity).toBe(0.5);
  });

  test('handles circular reference detection', () => {
    const input: NodeData = {
      tag: 'DIV',
      width: 100,
      height: 50,
      children: []
    };
    // Create circular reference
    input.children!.push(input);

    expect(() => preprocessData(input)).toThrow();
  });
});

describe('layout defaults', () => {
  test('applies flex layout defaults', () => {
    const input: NodeData = {
      tag: 'DIV',
      display: 'flex',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    const flexNode = result.children![0];
    expect(flexNode.figmaLayoutMode).toBe('HORIZONTAL');
    expect(flexNode.flexDirection).toBe('row');
  });

  test('applies grid layout defaults', () => {
    const input: NodeData = {
      tag: 'DIV',
      display: 'grid',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    const gridNode = result.children![0];
    expect(gridNode.figmaLayoutMode).toBe('GRID');
    // Grid mode doesn't use layoutWrap
    expect(gridNode.display).toBe('grid');
  });

  test('applies block layout defaults', () => {
    const input: NodeData = {
      tag: 'DIV',
      display: 'block',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    expect(result.figmaLayoutMode).toBe('VERTICAL');
  });
});

describe('unit conversion', () => {
  test('converts percentage widths with parent context', () => {
    const input: NodeData = {
      tag: 'DIV',
      width: 1000,
      height: 500,
      children: [{
        tag: 'DIV',
        width: '50%',
        height: '25%'
      }]
    };

    const result = preprocessData(input);
    expect(result.children![0].width).toBe(500);
    expect(result.children![0].height).toBe(125);
  });

  test('converts em units based on font size', () => {
    const input: NodeData = {
      tag: 'DIV',
      fontSize: 20,
      width: '2em',
      height: 50
    };

    const result = preprocessData(input);
    expect(result.width).toBe(40);
  });
});
