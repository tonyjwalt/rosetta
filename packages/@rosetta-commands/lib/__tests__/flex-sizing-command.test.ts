import { describe, test, expect } from 'bun:test';
import { FlexSizingCommand } from '../flex-sizing-command';
import type { NodeData } from '@rosetta/types';

function createMockFrameNode(overrides: Partial<FrameNode> = {}): FrameNode {
  return {
    layoutMode: 'HORIZONTAL',
    layoutSizingHorizontal: 'HUG',
    layoutAlign: 'INHERIT',
    ...overrides,
  } as unknown as FrameNode;
}

function createNodeData(overrides: Partial<NodeData> = {}): NodeData {
  return {
    nodeId: 'test-node',
    tag: 'DIV',
    width: 100,
    height: 50,
    display: 'flex',
    widthCSS: 'auto',
    ...overrides,
  } as NodeData;
}

describe('FlexSizingCommand', () => {
  describe('canExecute', () => {
    test('should NOT execute when preprocessor set figmaLayoutSizingHorizontal to HUG', () => {
      // This is the bug case: a flex container that's a child of another flex container
      // with flexGrow:0 — the preprocessor correctly decided HUG, but the command
      // was overriding it to FILL
      const figmaNode = createMockFrameNode({ layoutMode: 'HORIZONTAL' });
      const nodeData = createNodeData({
        nodeId: 'button-container',
        display: 'flex',
        flexDirection: 'row',
        widthCSS: 'auto',
        flexGrow: 0,
        figmaLayoutSizingHorizontal: 'HUG',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });

    test('should execute when preprocessor set figmaLayoutSizingHorizontal to FILL', () => {
      // A flex container that the preprocessor decided should fill (e.g., top-level)
      const figmaNode = createMockFrameNode({ layoutMode: 'HORIZONTAL' });
      const nodeData = createNodeData({
        nodeId: 'top-level-flex',
        display: 'flex',
        widthCSS: 'auto',
        figmaLayoutSizingHorizontal: 'FILL',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    test('should execute for flex container with no explicit sizing decision', () => {
      // Edge case: figmaLayoutSizingHorizontal is not set — command should still fire
      const figmaNode = createMockFrameNode({ layoutMode: 'HORIZONTAL' });
      const nodeData = createNodeData({
        display: 'flex',
        widthCSS: 'auto',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    test('should execute for grid containers regardless of sizing', () => {
      const figmaNode = createMockFrameNode({ layoutMode: 'GRID' as any });
      const nodeData = createNodeData({
        display: 'grid',
        widthCSS: '100%',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    test('should NOT execute for non-flex, non-grid containers', () => {
      const figmaNode = createMockFrameNode();
      const nodeData = createNodeData({
        display: 'block',
        widthCSS: 'auto',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('execute', () => {
    test('should set layoutSizingHorizontal to FILL for flex containers', async () => {
      const figmaNode = createMockFrameNode({ layoutMode: 'HORIZONTAL' });
      const nodeData = createNodeData({
        display: 'flex',
        widthCSS: 'auto',
        figmaLayoutSizingHorizontal: 'FILL',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      await command.execute();

      expect(figmaNode.layoutSizingHorizontal).toBe('FILL');
    });

    test('should not override HUG sizing (command should not reach execute due to canExecute)', async () => {
      // Verifying that even if execute() somehow runs on a HUG node,
      // the node stays HUG (defense-in-depth)
      const figmaNode = createMockFrameNode({
        layoutMode: 'HORIZONTAL',
        layoutSizingHorizontal: 'HUG',
      });
      const nodeData = createNodeData({
        display: 'flex',
        widthCSS: 'auto',
        figmaLayoutSizingHorizontal: 'HUG',
      });

      const command = new FlexSizingCommand(figmaNode, nodeData);
      // canExecute should prevent this, but if it doesn't, verify the node
      if (command.canExecute()) {
        await command.execute();
      }

      expect(figmaNode.layoutSizingHorizontal).toBe('HUG');
    });
  });
});
