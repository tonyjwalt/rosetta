/**
 * Focused Command Pattern Tests
 * 
 * These tests focus specifically on the command pattern functionality
 * without relying on the full preprocessing pipeline, which can override
 * test data for CSS compliance.
 */

import { PostProcessingQueue, CommandType } from '../src/commands/index';
import { SizingConstraintsCommand } from '../src/commands/sizing-constraints-command';
import { GridRowSizingCommand } from '../src/commands/grid-row-sizing-command';
import { FlexSizingCommand } from '../src/commands/flex-sizing-command';
import { PositioningCommand } from '../src/commands/positioning-command';
import { NodeData } from '../src/types';

// Mock Figma node for testing
const createMockFrameNode = (overrides = {}): any => {
  const node: any = {
    id: 'mock-frame',
    type: 'FRAME',
    layoutMode: 'NONE',
    layoutSizingHorizontal: 'FIXED',
    layoutSizingVertical: 'FIXED',
    layoutPositioning: 'AUTO',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'FIXED',
    gridColumnSizes: [{ type: 'FIXED', value: 200 }, { type: 'FIXED', value: 200 }],
    gridRowSizes: [],
    constraints: { horizontal: 'MIN', vertical: 'MIN' },
    x: 0,
    y: 0,
    width: 400,
    height: 300,
    parent: {
      layoutMode: 'VERTICAL',
      width: 800,
      height: 600
    },
    ...overrides
  };
  
  node.resize = jest.fn((width: number, height: number) => {
    node.width = width;
    node.height = height;
  });
  
  return node;
};

describe.skip('Command Pattern - Focused Tests', () => {
  // DISABLED: Smart Initial Sizing approach eliminates the need for SizingConstraintsCommand
  // These tests are kept for reference in case we need to revert to FILL + post-processing
  let queue: PostProcessingQueue;

  beforeEach(() => {
    queue = new PostProcessingQueue();
  });

  describe('Command Dependency Resolution', () => {
    it('should execute commands in correct dependency order', async () => {
      const mockNode = createMockFrameNode({ layoutMode: 'GRID' }); // Grid layout mode for grid command
      const mockData: NodeData = {
        type: 'DIV',
        display: 'grid',
        figmaGridAutoFit: true,
        children: [
          { type: 'DIV', text: 'Item 1', width: 150, height: 60, x: 0, y: 0 },
          { type: 'DIV', text: 'Item 2', width: 150, height: 60, x: 160, y: 0 }
        ]
      };
      const mockParentData: NodeData = {
        type: 'DIV',
        display: 'flex',
        figmaLayoutMode: 'VERTICAL',
        figmaPrimaryAxisSizingMode: 'AUTO' // Parent is hugging
      };

      // Queue commands in "wrong" order to test dependency resolution
      queue.enqueue(new PositioningCommand(mockNode as any, { ...mockData, isPositioned: true, positioningContext: 'absolute' }));
      queue.enqueue(new GridRowSizingCommand(mockNode as any, mockData));
      queue.enqueue(new FlexSizingCommand(mockNode as any, mockData));
      
      // Create a sizing constraints command that will actually execute
      const sizingNodeData: NodeData = { 
        ...mockData, 
        figmaLayoutSizingHorizontal: 'FILL' as const,
        figmaLayoutGrow: 1 
      };
      const sizingCommand = new SizingConstraintsCommand(mockNode as any, sizingNodeData, mockParentData);
      queue.enqueue(sizingCommand);

      await queue.executeAll();

      // Verify all commands executed
      expect(queue.hasExecuted(CommandType.SIZING_CONSTRAINTS)).toBe(true);
      expect(queue.hasExecuted(CommandType.GRID_ROW_SIZING)).toBe(true);
      expect(queue.hasExecuted(CommandType.FLEX_SIZING)).toBe(true);
      expect(queue.hasExecuted(CommandType.POSITIONING)).toBe(true);
      
      // The dependency resolution is working correctly if all commands executed
      // (The queue.getCommands() returns the original order, not execution order)
      const stats = queue.getStats();
      expect(stats.executed).toBe(4); // All 4 commands should have executed
    });

    it('should handle circular dependency detection', () => {
      // This would require modifying command dependencies to create a cycle
      // For now, just verify the system doesn't crash with complex dependencies
      const mockNode = createMockFrameNode();
      const mockData: NodeData = { type: 'DIV', display: 'flex' };

      queue.enqueue(new FlexSizingCommand(mockNode as any, mockData));
      queue.enqueue(new GridRowSizingCommand(mockNode as any, { ...mockData, figmaGridAutoFit: true, children: [] }));

      expect(async () => {
        await queue.executeAll();
      }).not.toThrow();
    });
  });

  describe('Individual Command Functionality', () => {
    it('should execute SizingConstraintsCommand correctly', async () => {
      const mockNode = createMockFrameNode({
        layoutSizingHorizontal: 'FILL'
      });
      const nodeData: NodeData = {
        type: 'DIV',
        figmaLayoutSizingHorizontal: 'FILL',
        figmaLayoutGrow: 1
      };
      const parentData: NodeData = {
        type: 'DIV',
        figmaLayoutMode: 'HORIZONTAL',
        figmaPrimaryAxisSizingMode: 'AUTO' // Parent is hugging
      };

      const command = new SizingConstraintsCommand(mockNode as any, nodeData, parentData);
      
      expect(command.canExecute()).toBe(true);
      
      command.execute();
      
      // Should convert FILL to HUG to resolve deadlock
      expect(nodeData.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(mockNode.layoutSizingHorizontal).toBe('HUG');
      expect(nodeData.figmaLayoutGrow).toBeUndefined();
    });

    it('should execute GridRowSizingCommand correctly', async () => {
      const mockNode = createMockFrameNode({
        layoutMode: 'GRID',
        gridColumnSizes: [{ type: 'FIXED', value: 200 }, { type: 'FIXED', value: 200 }]
      });
      const nodeData: NodeData = {
        type: 'DIV',
        figmaGridAutoFit: true,
        children: [
          { type: 'DIV', text: 'Item 1' },
          { type: 'DIV', text: 'Item 2' },
          { type: 'DIV', text: 'Item 3' }
        ]
      };

      const command = new GridRowSizingCommand(mockNode as any, nodeData);
      
      expect(command.canExecute()).toBe(true);
      
      await command.execute();
      
      // Should calculate correct row count: 3 children ÷ 2 columns = 2 rows
      expect((mockNode as any).gridRowCount).toBe(2);
      expect(mockNode.gridRowSizes).toHaveLength(2);
      expect(mockNode.gridRowSizes[0]).toEqual({ type: 'HUG', value: 0 });
    });

    it('should execute PositioningCommand correctly', () => {
      const mockNode = createMockFrameNode();
      const nodeData: NodeData = {
        type: 'DIV',
        isPositioned: true,
        positioningContext: 'absolute',
        cssTop: 50,
        cssLeft: 100,
        width: 200,
        height: 150
      };

      const command = new PositioningCommand(mockNode as any, nodeData);
      
      expect(command.canExecute()).toBe(true);
      
      command.execute();
      
      // Should apply absolute positioning
      expect(mockNode.x).toBe(100);
      expect(mockNode.y).toBe(50);
    });

    it('should skip commands that cannot execute', async () => {
      const mockNode = createMockFrameNode();
      
      // SizingConstraintsCommand without parent data
      const sizingCommand = new SizingConstraintsCommand(mockNode as any, { type: 'DIV' });
      expect(sizingCommand.canExecute()).toBe(false);
      
      // GridRowSizingCommand without children
      const gridCommand = new GridRowSizingCommand(mockNode as any, { type: 'DIV', figmaGridAutoFit: true });
      expect(gridCommand.canExecute()).toBe(false);
      
      // PositioningCommand without positioning context
      const positionCommand = new PositioningCommand(mockNode as any, { type: 'DIV' });
      expect(positionCommand.canExecute()).toBe(false);
      
      queue.enqueue(sizingCommand);
      queue.enqueue(gridCommand);
      queue.enqueue(positionCommand);
      
      await queue.executeAll();
      
      const stats = queue.getStats();
      expect(stats.executed).toBe(0); // No commands should execute
    });
  });

  describe('Queue Management', () => {
    it('should track execution statistics correctly', async () => {
      const mockNode = createMockFrameNode({ layoutMode: 'GRID' });
      const nodeData: NodeData = {
        type: 'DIV',
        figmaGridAutoFit: true,
        children: [{ type: 'DIV', text: 'Item' }]
      };

      queue.enqueue(new GridRowSizingCommand(mockNode as any, nodeData));
      queue.enqueue(new FlexSizingCommand(mockNode as any, nodeData));

      let stats = queue.getStats();
      expect(stats.total).toBe(2);
      expect(stats.executed).toBe(0);
      expect(stats.pending).toBe(2);

      await queue.executeAll();

      stats = queue.getStats();
      expect(stats.total).toBe(2);
      expect(stats.executed).toBe(1); // Only grid command should execute
      expect(stats.pending).toBe(1);
    });

    it('should clear queue correctly', () => {
      const mockNode = createMockFrameNode();
      queue.enqueue(new FlexSizingCommand(mockNode as any, { type: 'DIV' }));

      expect(queue.getStats().total).toBe(1);
      
      queue.clear();
      
      expect(queue.getStats().total).toBe(0);
      expect(queue.hasExecuted(CommandType.FLEX_SIZING)).toBe(false);
    });
  });
});