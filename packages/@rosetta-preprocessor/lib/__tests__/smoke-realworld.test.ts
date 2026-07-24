import { describe, test, expect } from 'bun:test';
import { preprocessData } from '../index';
import type { NodeData } from '@rosetta/types';
import tableFixture from './fixtures/table-heavy-page.json';
import zindexFixture from './fixtures/zindex-layering-page.json';
import cssVarsFixture from './fixtures/css-variables-page.json';

describe('real-world capture smoke tests', () => {
  describe('table-heavy page', () => {
    test('processes without errors', () => {
      const result = preprocessData(tableFixture as NodeData);
      expect(result).toBeDefined();
      expect(result.children).toBeDefined();
      expect(result.children!.length).toBeGreaterThan(0);
    });

    test('table elements render as structured layouts (not placeholders)', () => {
      const result = preprocessData(tableFixture as NodeData);
      const table = findNodeByTag(result, 'TABLE');
      expect(table).toBeDefined();
      expect(table!.figmaLayoutMode).toBe('VERTICAL');
      // Rows should be horizontal
      const row = findNodeByTag(table!, 'TR');
      expect(row).toBeDefined();
      expect(row!.figmaLayoutMode).toBe('HORIZONTAL');
    });

    test('table cell content is preserved', () => {
      const result = preprocessData(tableFixture as NodeData);
      const cell = findNodeByTag(result, 'TD');
      expect(cell).toBeDefined();
      expect(cell!.text).toBeDefined();
      expect(cell!.text).not.toContain('Unsupported');
    });
  });

  describe('z-index layering page', () => {
    test('processes without errors', () => {
      const result = preprocessData(zindexFixture as NodeData);
      expect(result).toBeDefined();
      expect(result.children).toBeDefined();
      expect(result.children!.length).toBeGreaterThan(0);
    });

    test('z-index values are preserved for overlapping elements', () => {
      const result = preprocessData(zindexFixture as NodeData);
      const modal = findNodeById(result, 'modal-overlay');
      expect(modal).toBeDefined();
      expect(modal!.zIndex).toBeGreaterThan(0);
    });
  });

  describe('CSS variables page', () => {
    test('processes without errors', () => {
      const result = preprocessData(cssVarsFixture as NodeData);
      expect(result).toBeDefined();
      expect(result.children).toBeDefined();
      expect(result.children!.length).toBeGreaterThan(0);
    });

    test('CSS variable references are preserved in output', () => {
      const result = preprocessData(cssVarsFixture as NodeData);
      const nodeWithVars = findNodeWithCssVariables(result);
      expect(nodeWithVars).toBeDefined();
      expect(Object.keys(nodeWithVars!.cssVariables!).length).toBeGreaterThan(0);
    });
  });
});

// --- Helpers ---

function findNodeByTag(node: NodeData, tag: string): NodeData | undefined {
  if (node.tag === tag) return node;
  if (!node.children) return undefined;
  for (const child of node.children) {
    const found = findNodeByTag(child, tag);
    if (found) return found;
  }
  return undefined;
}

function findNodeById(node: NodeData, nodeId: string): NodeData | undefined {
  if (node.nodeId === nodeId) return node;
  if (!node.children) return undefined;
  for (const child of node.children) {
    const found = findNodeById(child, nodeId);
    if (found) return found;
  }
  return undefined;
}

function findNodeWithCssVariables(node: NodeData): NodeData | undefined {
  if (node.cssVariables && Object.keys(node.cssVariables).length > 0) return node;
  if (!node.children) return undefined;
  for (const child of node.children) {
    const found = findNodeWithCssVariables(child);
    if (found) return found;
  }
  return undefined;
}
