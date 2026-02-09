import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Border Style Processing', () => {
  test('converts dashed border style to dash pattern', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toEqual([6, 4]); // 3 * 2px, 2 * 2px
  });

  test('converts dotted border style to dash pattern', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 3,
      borderStyle: 'dotted',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toEqual([3, 3]); // border width, border width
  });

  test('converts double border style to dash pattern', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 1,
      borderStyle: 'double',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toEqual([1, 1, 1, 2]); // Complex double pattern
  });

  test('does not create dash pattern for solid borders', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 2,
      borderStyle: 'solid',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toBeUndefined();
  });

  test('does not create dash pattern for unsupported border styles', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 2,
      borderStyle: 'groove',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toBeUndefined();
  });

  test('does not process border style without border width', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderStyle: 'dashed',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toBeUndefined();
  });

  test('handles minimum dash pattern values', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 0.5, // Very thin border
      borderStyle: 'dashed',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toEqual([3, 2]); // Minimum values applied
  });

  test('scales dash pattern with border width', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 4,
      borderStyle: 'dashed',
      borderColor: '#000000'
    };

    const result = preprocessData(input);
    expect(result.dashPattern).toEqual([12, 8]); // 3 * 4px, 2 * 4px
  });

  test('processes border styles in nested children', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          width: 100,
          height: 50,
          borderWidth: 1,
          borderStyle: 'dotted',
          borderColor: '#ff0000'
        }
      ]
    };

    const result = preprocessData(input);
    expect(result.children![0].dashPattern).toEqual([1, 1]);
  });
});