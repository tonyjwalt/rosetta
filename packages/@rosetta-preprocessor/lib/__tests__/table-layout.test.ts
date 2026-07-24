import { describe, test, expect } from 'bun:test';
import { preprocessData } from '../index';
import type { NodeData } from '@rosetta/types';

describe('table layout support', () => {
  test('display:table renders as VERTICAL auto-layout', () => {
    const input: NodeData = {
      nodeId: 'table-1',
      tag: 'TABLE',
      display: 'table',
      width: 600,
      height: 200,
      children: [{
        nodeId: 'row-1',
        tag: 'TR',
        display: 'table-row',
        width: 600,
        height: 40,
      }]
    };

    const result = preprocessData(input);
    // Table node is the root since it doesn't need a neutral wrapper
    expect(result.figmaLayoutMode).toBe('VERTICAL');
  });

  test('display:table-row renders as HORIZONTAL auto-layout', () => {
    const input: NodeData = {
      nodeId: 'table-1',
      tag: 'TABLE',
      display: 'table',
      width: 600,
      height: 200,
      children: [{
        nodeId: 'row-1',
        tag: 'TR',
        display: 'table-row',
        width: 600,
        height: 40,
      }]
    };

    const result = preprocessData(input);
    const rowNode = result.children![0];
    expect(rowNode.figmaLayoutMode).toBe('HORIZONTAL');
  });

  test('display:table-cell renders with fixed width (no HUG/FILL)', () => {
    const input: NodeData = {
      nodeId: 'table-1',
      tag: 'TABLE',
      display: 'table',
      width: 600,
      height: 200,
      children: [{
        nodeId: 'row-1',
        tag: 'TR',
        display: 'table-row',
        width: 600,
        height: 40,
        children: [{
          nodeId: 'cell-1',
          tag: 'TD',
          display: 'table-cell',
          width: 150,
          height: 40,
          text: 'Cell content'
        }]
      }]
    };

    const result = preprocessData(input);
    const cellNode = result.children![0].children![0];
    // table-cell should use FIXED width to preserve computed dimensions in auto-layout parent
    expect(cellNode.figmaLayoutSizingHorizontal).toBe('FIXED');
    expect(cellNode.figmaLayoutMode).toBe('VERTICAL');
  });

  test('table-header-group/row-group/footer-group render as VERTICAL auto-layout', () => {
    const input: NodeData = {
      nodeId: 'table-1',
      tag: 'TABLE',
      display: 'table',
      width: 600,
      height: 200,
      children: [{
        nodeId: 'thead-1',
        tag: 'THEAD',
        display: 'table-header-group',
        width: 600,
        height: 40,
      }, {
        nodeId: 'tbody-1',
        tag: 'TBODY',
        display: 'table-row-group',
        width: 600,
        height: 120,
      }, {
        nodeId: 'tfoot-1',
        tag: 'TFOOT',
        display: 'table-footer-group',
        width: 600,
        height: 40,
      }]
    };

    const result = preprocessData(input);
    expect(result.children![0].figmaLayoutMode).toBe('VERTICAL');
    expect(result.children![1].figmaLayoutMode).toBe('VERTICAL');
    expect(result.children![2].figmaLayoutMode).toBe('VERTICAL');
  });

  test('table content text is preserved, not replaced with Unsupported message', () => {
    const input: NodeData = {
      nodeId: 'table-1',
      tag: 'TABLE',
      display: 'table',
      width: 600,
      height: 80,
      children: [{
        nodeId: 'row-1',
        tag: 'TR',
        display: 'table-row',
        width: 600,
        height: 40,
        children: [{
          nodeId: 'cell-1',
          tag: 'TD',
          display: 'table-cell',
          width: 150,
          height: 40,
          text: 'Hello'
        }]
      }]
    };

    const result = preprocessData(input);
    const cellNode = result.children![0].children![0];
    expect(cellNode.text).toBe('Hello');
    // Ensure no 'Unsupported' text on table or row nodes
    expect(result.text || '').not.toContain('Unsupported');
    expect(result.children![0].text || '').not.toContain('Unsupported');
  });
});
