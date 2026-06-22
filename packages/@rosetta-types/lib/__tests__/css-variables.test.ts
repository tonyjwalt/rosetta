import { describe, test, expect } from 'bun:test';
import type { NodeData } from '../index';

describe('NodeData.cssVariables', () => {
  test('accepts a Record<string, string> mapping property names to variable names', () => {
    const node: NodeData = {
      cssVariables: { color: '--primary', backgroundColor: '--bg-surface' },
    };
    expect(node.cssVariables).toEqual({ color: '--primary', backgroundColor: '--bg-surface' });
  });

  test('is optional — nodes without variables omit it', () => {
    const node: NodeData = {};
    expect(node.cssVariables).toBeUndefined();
  });
});
