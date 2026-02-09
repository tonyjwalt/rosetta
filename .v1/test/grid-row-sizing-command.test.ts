/// <reference types="@figma/plugin-typings" />

import { GridRowSizingCommand } from '../src/commands/grid-row-sizing-command';
import { NodeData } from '../src/types';
import { CommandPriority } from '../src/commands/index';

// Mock Figma API
(global as any).figma = {
  createFrame: jest.fn(() => ({
    layoutMode: 'GRID',
    gridColumnSizes: [{ type: 'FLEX', value: 1 }, { type: 'FLEX', value: 1 }],
    gridRowSizes: [],
    gridRowCount: 0
  }))
} as any;

describe('GridRowSizingCommand', () => {
  let mockFigmaNode: any;
  let nodeData: NodeData;

  beforeEach(() => {
    mockFigmaNode = {
      layoutMode: 'GRID',
      gridColumnSizes: [{ type: 'FLEX', value: 1 }, { type: 'FLEX', value: 1 }],
      gridRowSizes: [],
      gridRowCount: 0
    };

    nodeData = {
      name: 'test-grid',
      figmaGridAutoFit: true,
      children: [
        { name: 'child1' },
        { name: 'child2' },
        { name: 'child3' }
      ]
    };
  });

  describe('command properties', () => {
    it('should have correct type and priority', () => {
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      
      expect(command.type).toBe('GRID_ROW_SIZING');
      expect(command.priority).toBe(CommandPriority.GRID_ROW_SIZING);
      expect(command.id).toMatch(/^GRID_ROW_SIZING-\d+$/);
    });

    it('should provide descriptive description', () => {
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      const description = command.getDescription();
      
      expect(description).toContain('test-grid');
      expect(description).toContain('3 children');
      expect(description).toContain('2 rows');
    });
  });

  describe('canExecute', () => {
    it('should return true for valid grid with auto-fit', () => {
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    it('should return false when figmaGridAutoFit is false', () => {
      nodeData.figmaGridAutoFit = false;
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when no children', () => {
      nodeData.children = undefined;
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false when layoutMode is not GRID', () => {
      mockFigmaNode.layoutMode = 'VERTICAL';
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('execute', () => {
    it('should calculate correct row count for 3 children in 2 columns', async () => {
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.gridRowCount).toBe(2); // Math.ceil(3/2) = 2
      expect(mockFigmaNode.gridRowSizes).toHaveLength(2);
      expect(mockFigmaNode.gridRowSizes[0]).toEqual({ type: 'HUG', value: 0 });
      expect(mockFigmaNode.gridRowSizes[1]).toEqual({ type: 'HUG', value: 0 });
    });

    it('should calculate correct row count for 4 children in 2 columns', async () => {
      nodeData.children = [
        { name: 'child1' },
        { name: 'child2' },
        { name: 'child3' },
        { name: 'child4' }
      ];
      
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.gridRowCount).toBe(2); // Math.ceil(4/2) = 2
      expect(mockFigmaNode.gridRowSizes).toHaveLength(2);
    });

    it('should handle single column grid', async () => {
      mockFigmaNode.gridColumnSizes = [{ type: 'FLEX', value: 1 }];
      
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.gridRowCount).toBe(3); // Math.ceil(3/1) = 3
      expect(mockFigmaNode.gridRowSizes).toHaveLength(3);
    });

    it('should handle case where gridColumnSizes is undefined', async () => {
      mockFigmaNode.gridColumnSizes = undefined;
      
      const command = new GridRowSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      // Should use children count as column count
      expect(mockFigmaNode.gridRowCount).toBe(1); // Math.ceil(3/3) = 1
      expect(mockFigmaNode.gridRowSizes).toHaveLength(1);
    });
  });
});