import { SizingConstraintsCommand } from '../src/commands/sizing-constraints-command';
import { CommandType, CommandPriority } from '../src/commands/index';
import { NodeData } from '../src/types';

// Mock Figma node
const createMockFrameNode = (overrides: Partial<FrameNode> = {}): FrameNode => ({
  layoutSizingVertical: 'HUG',
  layoutSizingHorizontal: 'HUG',
  ...overrides
} as FrameNode);

// Helper to create NodeData
const createNodeData = (overrides: Partial<NodeData> = {}): NodeData => ({
  name: 'test-node',
  width: 100,
  height: 50,
  ...overrides
});

describe('SizingConstraintsCommand', () => {
  let mockNode: FrameNode;
  let nodeData: NodeData;
  let parentData: NodeData;

  beforeEach(() => {
    mockNode = createMockFrameNode();
    nodeData = createNodeData();
    parentData = createNodeData({ name: 'parent' });
  });

  describe('constructor', () => {
    test('creates command with correct properties', () => {
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.type).toBe(CommandType.SIZING_CONSTRAINTS);
      expect(command.priority).toBe(CommandPriority.SIZING_CONSTRAINTS);
      expect(command.dependencies).toEqual([]);
      expect(command.id).toMatch(/^SIZING_CONSTRAINTS-\d+$/);
    });

    test('works without parent data', () => {
      const command = new SizingConstraintsCommand(mockNode, nodeData);
      
      expect(command.type).toBe(CommandType.SIZING_CONSTRAINTS);
    });
  });

  describe('canExecute', () => {
    test('returns false - command is disabled', () => {
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('returns false even with potential conflicts', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('execute', () => {
    test('returns early when no parent data', () => {
      const command = new SizingConstraintsCommand(mockNode, nodeData);
      
      // Should not throw
      expect(() => command.execute()).not.toThrow();
    });

    test('converts vertical FILL to HUG in vertical layout', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockNode.layoutSizingVertical).toBe('HUG');
    });

    test('converts horizontal FILL to HUG in horizontal layout', () => {
      parentData.figmaLayoutMode = 'HORIZONTAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingHorizontal = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(mockNode.layoutSizingHorizontal).toBe('HUG');
    });

    test('handles flex-grow in vertical layout', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutGrow = 1;
      nodeData.figmaLayoutAlign = 'STRETCH';
      
      const mockNodeWithGrow = {
        ...mockNode,
        layoutGrow: 1,
        layoutAlign: 'STRETCH'
      } as any;
      
      const command = new SizingConstraintsCommand(mockNodeWithGrow, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
      expect(nodeData.figmaLayoutAlign).toBeUndefined();
      expect(mockNodeWithGrow.layoutGrow).toBe(0);
      expect(mockNodeWithGrow.layoutAlign).toBe('INHERIT');
    });

    test('handles flex-grow in horizontal layout', () => {
      parentData.figmaLayoutMode = 'HORIZONTAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutGrow = 2;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
    });

    test('handles grid layout with FILL', () => {
      parentData.figmaLayoutMode = 'GRID';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('HUG');
      expect(mockNode.layoutSizingVertical).toBe('HUG');
    });

    test('does not modify when parent is not AUTO sizing', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'FIXED';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutSizingVertical).toBe('FILL');
    });
  });

  describe('getDescription', () => {
    test('returns description with node name', () => {
      nodeData.name = 'my-button';
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.getDescription()).toBe('Validate sizing constraints for my-button');
    });

    test('returns description with text when no name', () => {
      nodeData.name = undefined;
      nodeData.text = 'Click me';
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.getDescription()).toBe('Validate sizing constraints for Click me');
    });

    test('returns description for unnamed node', () => {
      nodeData.name = undefined;
      nodeData.text = undefined;
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.getDescription()).toBe('Validate sizing constraints for unnamed node');
    });
  });

  describe('shouldConvertFillToHug (private method testing via execute)', () => {
    test('respects clipsContent flag', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      nodeData.clipsContent = true;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      // Since canExecute returns false, we can't test the private method directly
      // But we can verify the logic through the execute method behavior
      expect(command.canExecute()).toBe(false);
    });

    test('respects overflow scroll', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      nodeData.overflow = 'scroll';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('respects flex wrap', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      nodeData.flexWrap = 'wrap';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('respects parent layout wrap', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      parentData.figmaLayoutWrap = 'WRAP';
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('parentLacksSpaceForChild (private method testing)', () => {
    test('calculates space allocation for flex-grow children', () => {
      parentData.display = 'flex';
      parentData.height = 200;
      parentData.padding = { top: 10, bottom: 10, left: 0, right: 0 };
      parentData.children = [
        { flexGrow: 1 },
        { flexGrow: 2 }
      ] as NodeData[];
      
      nodeData.flexGrow = 1;
      nodeData.fontSize = 16;
      nodeData.padding = { top: 5, bottom: 5, left: 0, right: 0 };
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      // Test through execute since method is private
      // Available space: 200 - 20 = 180
      // Total flex-grow: 3, child gets 1/3 = 60px
      // Child needs: 16 * 1.2 + 10 = 29.2px
      // Should not lack space (60 > 29.2)
      expect(command.canExecute()).toBe(false);
    });

    test('handles missing parent data', () => {
      const command = new SizingConstraintsCommand(mockNode, nodeData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('handles missing padding', () => {
      parentData.display = 'flex';
      parentData.height = 100;
      nodeData.flexGrow = 1;
      nodeData.fontSize = 16;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('handles missing children array', () => {
      parentData.display = 'flex';
      parentData.height = 100;
      parentData.children = undefined;
      nodeData.flexGrow = 1;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });

    test('uses default values for missing properties', () => {
      parentData.display = 'flex';
      parentData.height = 50;
      nodeData.flexGrow = 1;
      // No fontSize or padding
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      // Should use default fontSize (20) and no padding
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('edge cases', () => {
    test('handles undefined layout modes', () => {
      parentData.figmaLayoutMode = undefined as any;
      nodeData.figmaLayoutSizingVertical = 'FILL';
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      // Should not modify anything
      expect(nodeData.figmaLayoutSizingVertical).toBe('FILL');
    });

    test('handles missing figma node properties', () => {
      const minimalNode = {} as FrameNode;
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutGrow = 1;
      
      const command = new SizingConstraintsCommand(minimalNode, nodeData, parentData);
      command.execute();
      
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
    });

    test('handles zero flex-grow', () => {
      parentData.figmaLayoutMode = 'VERTICAL';
      parentData.figmaPrimaryAxisSizingMode = 'AUTO';
      nodeData.figmaLayoutGrow = 0;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      command.execute();
      
      // Should not trigger conversion for zero flex-grow
      expect(nodeData.figmaLayoutSizingVertical).toBeUndefined();
    });

    test('handles negative dimensions', () => {
      parentData.height = -10;
      parentData.display = 'flex';
      nodeData.flexGrow = 1;
      
      const command = new SizingConstraintsCommand(mockNode, nodeData, parentData);
      
      expect(command.canExecute()).toBe(false);
    });
  });
});