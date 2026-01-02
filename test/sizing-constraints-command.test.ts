/// <reference types="@figma/plugin-typings" />

import { SizingConstraintsCommand } from '../src/commands/sizing-constraints-command';
import { NodeData } from '../src/types';

// Mock Figma API
(global as any).figma = {
  createFrame: jest.fn(() => ({
    type: 'FRAME',
    layoutSizingHorizontal: 'HUG',
    layoutSizingVertical: 'HUG',
    layoutGrow: 0,
    layoutAlign: 'INHERIT'
  }))
} as any;

describe.skip('SizingConstraintsCommand', () => {
  // DISABLED: Smart Initial Sizing approach eliminates the need for this command
  // Tests are kept for reference in case we need to revert to FILL + post-processing
  let mockFigmaNode: FrameNode;
  let nodeData: NodeData;
  let parentData: NodeData;

  beforeEach(() => {
    mockFigmaNode = {
      type: 'FRAME',
      layoutSizingHorizontal: 'FILL',
      layoutSizingVertical: 'FILL',
      layoutGrow: 1,
      layoutAlign: 'STRETCH'
    } as any;

    nodeData = {
      name: 'test-node',
      figmaLayoutSizingHorizontal: 'FILL',
      figmaLayoutSizingVertical: 'FILL',
      figmaLayoutGrow: 1,
      figmaLayoutAlign: 'STRETCH'
    };

    parentData = {
      name: 'parent-node',
      figmaLayoutMode: 'VERTICAL',
      figmaPrimaryAxisSizingMode: 'AUTO'
    };
  });

  describe('canExecute', () => {
    it('should return true when parent context exists and conversion is needed', () => {
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(true);
    });

    it('should return false when no parent context', () => {
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when clipsContent is true', () => {
      nodeData.clipsContent = true;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when overflow is scroll', () => {
      nodeData.overflow = 'scroll';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when content can wrap', () => {
      nodeData.flexWrap = 'wrap';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when parent layout wrap is enabled', () => {
      parentData.figmaLayoutWrap = 'WRAP';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when parent is not hugging', () => {
      parentData.figmaPrimaryAxisSizingMode = 'FIXED';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when child is not filling', () => {
      nodeData.figmaLayoutSizingVertical = 'HUG';
      delete nodeData.figmaLayoutGrow;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('execute - Vertical Layout', () => {
    beforeEach(() => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
    });

    it('should convert FILL to HUG for vertical layout with FILL sizing', () => {
      nodeData.figmaLayoutSizingVertical = 'FILL';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockFigmaNode.layoutSizingVertical).toBe('HUG');
    });

    it('should convert FILL to HUG for vertical layout with layoutGrow', () => {
      nodeData.figmaLayoutGrow = 1;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockFigmaNode.layoutSizingVertical).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
      expect(nodeData.figmaLayoutAlign).toBeUndefined();
      expect((mockFigmaNode as any).layoutGrow).toBe(0);
      expect((mockFigmaNode as any).layoutAlign).toBe('INHERIT');
    });

    it('should not affect horizontal sizing in vertical layout', () => {
      nodeData.figmaLayoutSizingHorizontal = 'FILL';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('FILL');
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('FILL');
    });
  });

  describe('execute - Horizontal Layout', () => {
    beforeEach(() => {
      parentData.figmaLayoutMode = 'HORIZONTAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
    });

    it('should convert FILL to HUG for horizontal layout with FILL sizing', () => {
      nodeData.figmaLayoutSizingHorizontal = 'FILL';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('HUG');
    });

    it('should convert FILL to HUG for horizontal layout with layoutGrow', () => {
      nodeData.figmaLayoutGrow = 1;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
      expect(nodeData.figmaLayoutAlign).toBeUndefined();
    });

    it('should not affect vertical sizing in horizontal layout', () => {
      nodeData.figmaLayoutSizingVertical = 'FILL';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('FILL');
      expect(mockFigmaNode.layoutSizingVertical).toBe('FILL');
    });
  });

  describe('execute - Grid Layout', () => {
    beforeEach(() => {
      parentData.figmaLayoutMode = 'GRID';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
    });

    it('should convert FILL to HUG for grid layout with FILL sizing', () => {
      nodeData.figmaLayoutSizingVertical = 'FILL';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockFigmaNode.layoutSizingVertical).toBe('HUG');
    });

    it('should convert FILL to HUG for grid layout with layoutGrow', () => {
      nodeData.figmaLayoutGrow = 1;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockFigmaNode.layoutSizingVertical).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
      expect(nodeData.figmaLayoutAlign).toBeUndefined();
    });
  });

  describe('getDescription', () => {
    it('should return description with node name', () => {
      nodeData.name = 'test-node';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.getDescription()).toBe('Validate sizing constraints for test-node');
    });

    it('should return description with node text when no name', () => {
      delete nodeData.name;
      nodeData.text = 'test text';
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.getDescription()).toBe('Validate sizing constraints for test text');
    });

    it('should return description with unnamed when no name or text', () => {
      delete nodeData.name;
      delete nodeData.text;
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.getDescription()).toBe('Validate sizing constraints for unnamed node');
    });
  });

  describe('command properties', () => {
    it('should have correct type and priority', () => {
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command.type).toBe('SIZING_CONSTRAINTS');
      expect(command.priority).toBe(10); // CommandPriority.SIZING_CONSTRAINTS
    });

    it('should have unique ID', () => {
      const command1 = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      const command2 = new SizingConstraintsCommand(mockFigmaNode, nodeData, parentData);
      expect(command1.id).not.toBe(command2.id);
      expect(command1.id).toMatch(/^SIZING_CONSTRAINTS-\d+$/);
    });
  });

  describe('edge cases', () => {
    it('should handle missing layoutGrow and layoutAlign properties on Figma node', () => {
      const nodeWithoutLayoutProps = {
        type: 'FRAME',
        layoutSizingHorizontal: 'FILL',
        layoutSizingVertical: 'FILL'
      } as any;

      nodeData.figmaLayoutGrow = 1;
      const command = new SizingConstraintsCommand(nodeWithoutLayoutProps, nodeData, parentData);
      
      // Should not throw error when layoutGrow/layoutAlign don't exist
      expect(() => command.execute()).not.toThrow();
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
    });

    it('should handle execution without parent data', () => {
      const command = new SizingConstraintsCommand(mockFigmaNode, nodeData);
      
      // Should not throw error and should not modify anything
      expect(() => command.execute()).not.toThrow();
      expect(nodeData.figmaLayoutSizingVertical).toBe('FILL');
    });
  });
});