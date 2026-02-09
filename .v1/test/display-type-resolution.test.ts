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

  // === NEW DISPLAY TYPES TESTS ===
  
  describe('Grey Box Placeholders', () => {
    test('table display should create placeholder', () => {
      const node: NodeData = { type: 'div', display: 'table' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table');
      expect(node.figmaLayoutMode).toBe('NONE');
      expect(node.text).toBe('Unsupported: display: table');
    });

    test('table-cell display should create placeholder', () => {
      const node: NodeData = { type: 'div', display: 'table-cell' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-cell');
      expect(node.figmaLayoutMode).toBe('NONE');
      expect(node.text).toBe('Unsupported: display: table-cell');
    });

    test('table-row display should create placeholder', () => {
      const node: NodeData = { type: 'div', display: 'table-row' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-row');
      expect(node.figmaLayoutMode).toBe('NONE');
      expect(node.text).toBe('Unsupported: display: table-row');
    });
  });

  describe('Smart Fallbacks', () => {
    test('list-item display should use block with bullet', () => {
      const node: NodeData = { type: 'li', display: 'list-item' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('list-item');
      expect(node.figmaLayoutMode).toBe('VERTICAL');
      expect(node.text).toContain('• ');
    });

    test('inline-table display should use inline-block fallback', () => {
      const node: NodeData = { type: 'div', display: 'inline-table' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('inline-table');
      expect(node.figmaLayoutMode).toBe('HORIZONTAL');
      expect(node.figmaLayoutWrap).toBe('WRAP');
    });

    test('table-caption display should use block with center alignment', () => {
      const node: NodeData = { type: 'div', display: 'table-caption' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-caption');
      expect(node.figmaLayoutMode).toBe('VERTICAL');
      expect(node.textAlign).toBe('center');
    });

    test('table-header-group display should use block fallback', () => {
      const node: NodeData = { type: 'div', display: 'table-header-group' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-header-group');
      expect(node.figmaLayoutMode).toBe('VERTICAL');
    });

    test('table-footer-group display should use block fallback', () => {
      const node: NodeData = { type: 'div', display: 'table-footer-group' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-footer-group');
      expect(node.figmaLayoutMode).toBe('VERTICAL');
    });

    test('table-row-group display should use block fallback', () => {
      const node: NodeData = { type: 'div', display: 'table-row-group' };
      applyLayoutDefaults(node);
      expect(node.display).toBe('table-row-group');
      expect(node.figmaLayoutMode).toBe('VERTICAL');
    });
  });

  describe('Unknown Display Type Logging', () => {
    test('unknown display type should be logged', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const node: NodeData = { type: 'div', display: 'unknown-display', nodeId: 'test-123' };
      applyLayoutDefaults(node);
      expect(consoleSpy).toHaveBeenCalledWith('Unsupported display type: unknown-display (element: test-123)');
      consoleSpy.mockRestore();
    });
  });
});