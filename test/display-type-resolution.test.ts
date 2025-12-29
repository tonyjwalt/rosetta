import { applyLayoutDefaults } from '../src/preprocessor/layout';
import { NodeData } from '../src/types';

describe('Display Type Resolution', () => {
  test('div should default to block display', () => {
    const node: NodeData = { type: 'div' };
    applyLayoutDefaults(node);
    expect(node.display).toBe('block');
    expect(node.figmaLayoutMode).toBe('VERTICAL');
  });

  test('span should default to inline display', () => {
    const node: NodeData = { type: 'span' };
    applyLayoutDefaults(node);
    expect(node.display).toBe('inline');
  });

  test('button should default to inline-block display', () => {
    const node: NodeData = { type: 'button' };
    applyLayoutDefaults(node);
    expect(node.display).toBe('inline-block');
    expect(node.figmaLayoutMode).toBe('HORIZONTAL');
  });

  test('CSS display override should work', () => {
    const node: NodeData = { type: 'div', display: 'flex' };
    applyLayoutDefaults(node);
    expect(node.display).toBe('flex');
    expect(node.figmaLayoutMode).toBe('HORIZONTAL');
  });

  test('unknown type should default to block', () => {
    const node: NodeData = { type: 'custom-element' };
    applyLayoutDefaults(node);
    expect(node.display).toBe('block');
  });
});