/// <reference types="@figma/plugin-typings" />

import { FlexSizingCommand } from '../src/commands/flex-sizing-command';
import { NodeData } from '../src/types';
import { CommandPriority } from '../src/commands/index';

// Mock Figma API
(global as any).figma = {} as any;

describe('FlexSizingCommand', () => {
  let mockFigmaNode: any;
  let nodeData: NodeData;

  beforeEach(() => {
    mockFigmaNode = {
      layoutMode: 'HORIZONTAL',
      layoutSizingHorizontal: 'HUG',
      layoutAlign: 'MIN'
    };

    nodeData = {
      name: 'test-flex',
      display: 'flex',
      widthCSS: 'auto'
    };
  });

  describe('command properties', () => {
    it('should have correct type and priority', () => {
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      
      expect(command.type).toBe('FLEX_SIZING');
      expect(command.priority).toBe(CommandPriority.FLEX_SIZING);
      expect(command.id).toMatch(/^FLEX_SIZING-\d+$/);
    });

    it('should provide descriptive description for flex container', () => {
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      const description = command.getDescription();
      
      expect(description).toContain('flex container sizing');
      expect(description).toContain('test-flex');
    });

    it('should provide descriptive description for grid container', () => {
      nodeData.display = 'grid';
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      const description = command.getDescription();
      
      expect(description).toContain('grid container sizing');
      expect(description).toContain('test-flex');
    });
  });

  describe('canExecute', () => {
    it('should return true for flex container with auto width', () => {
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    it('should return true for flex container with no width specified', () => {
      nodeData.widthCSS = undefined;
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    it('should return true for grid container', () => {
      nodeData.display = 'grid';
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(true);
    });

    it('should return false for flex container with fixed width', () => {
      nodeData.widthCSS = '300px';
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });

    it('should return false for non-flex/grid display', () => {
      nodeData.display = 'block';
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      expect(command.canExecute()).toBe(false);
    });
  });

  describe('execute', () => {
    it('should set layoutSizingHorizontal to FILL for flex container', async () => {
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('FILL');
    });

    it('should set layoutSizingHorizontal to FILL for grid container', async () => {
      nodeData.display = 'grid';
      mockFigmaNode.layoutMode = 'GRID';
      
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('FILL');
    });

    it('should handle vertical flex layout', async () => {
      mockFigmaNode.layoutMode = 'VERTICAL';
      
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('FILL');
    });

    it('should not modify non-flex/grid layout modes', async () => {
      mockFigmaNode.layoutMode = 'NONE';
      
      const command = new FlexSizingCommand(mockFigmaNode, nodeData);
      await command.execute();
      
      expect(mockFigmaNode.layoutSizingHorizontal).toBe('HUG'); // Should remain unchanged
    });
  });
});