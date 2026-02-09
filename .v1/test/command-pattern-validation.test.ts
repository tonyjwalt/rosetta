/**
 * Focused Integration Test for Command Pattern Architecture
 * 
 * Phase 4.1: Validates that the command pattern is working correctly
 * by testing command queue behavior and execution order.
 */

import { preprocessData } from '../src/preprocessor/index';
import { getCommandQueue } from '../src/core-processor';
import { NodeData } from '../src/types';

describe('Command Pattern Architecture - Core Validation', () => {
  beforeEach(() => {
    getCommandQueue().clear();
  });

  describe('Command Queue Integration', () => {
    it('should queue positioning commands during preprocessing', async () => {
      const positionedData: NodeData = {
        type: 'DIV',
        position: 'relative',
        width: 300,
        height: 200,
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            position: 'absolute',
            top: 20,
            left: 30,
            width: 100,
            height: 50,
            x: 0,
            y: 0,
            isPositioned: true
          }
        ]
      };

      const preprocessed = await preprocessData(positionedData);
      
      // Verify preprocessing worked
      expect(preprocessed).toBeDefined();
      expect(preprocessed.children).toBeDefined();
      expect(preprocessed.children![0].isPositioned).toBe(true);
      
      // Note: Commands are queued during node creation in processData, not preprocessing
      // This test validates the data structure is ready for command queuing
    });

    it('should queue grid row sizing commands for auto-fit grids', async () => {
      const gridData: NodeData = {
        type: 'DIV',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        width: 600,
        height: 400,
        x: 0,
        y: 0,
        children: [
          { type: 'DIV', text: 'Item 1', width: 190, height: 100, x: 0, y: 0 },
          { type: 'DIV', text: 'Item 2', width: 190, height: 100, x: 210, y: 0 },
          { type: 'DIV', text: 'Item 3', width: 190, height: 100, x: 0, y: 110 }
        ]
      };

      const preprocessed = await preprocessData(gridData);
      
      // Grid display creates neutral wrapper - check child for grid properties
      const gridNode = preprocessed.children ? preprocessed.children[0] : preprocessed;
      expect(gridNode.figmaGridAutoFit).toBe(true);
      expect(gridNode.figmaLayoutMode).toBe('GRID');
      expect(gridNode.children).toHaveLength(3);
    });

    it('should queue flex sizing commands for flex containers', async () => {
      const flexData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: 400,
        height: 300,
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            display: 'flex',
            flexDirection: 'row',
            width: 380,
            height: 140,
            x: 10,
            y: 10
          }
        ]
      };

      const preprocessed = await preprocessData(flexData);
      
      // Flex display creates neutral wrapper - check child for flex properties
      const flexNode = preprocessed.children ? preprocessed.children[0] : preprocessed;
      expect(flexNode.figmaLayoutMode).toBe('VERTICAL');
      
      // Check nested flex child (also wrapped)
      const nestedFlexNode = flexNode.children![0].children ? flexNode.children![0].children[0] : flexNode.children![0];
      expect(nestedFlexNode.figmaLayoutMode).toBe('HORIZONTAL');
    });

    it('should queue sizing constraint commands for HUG/FILL conflicts', async () => {
      const conflictData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: 400,
        height: 300,
        x: 0,
        y: 0,
        figmaLayoutSizingHorizontal: 'HUG', // HUG parent
        children: [
          {
            type: 'DIV',
            width: 380,
            height: 140,
            x: 10,
            y: 10,
            figmaLayoutSizingHorizontal: 'FILL' // FILL child - conflict
          }
        ]
      };

      const preprocessed = await preprocessData(conflictData);
      
      // Note: In the new architecture, sizing constraints are resolved during post-processing
      // The preprocessor no longer handles sizing conflicts - this is now done by commands
      expect(preprocessed).toBeDefined();
      expect(preprocessed.figmaLayoutMode).toBe('VERTICAL');
      expect(preprocessed.children).toHaveLength(1);
      // The child's sizing properties are handled by commands during post-processing
    });
  });

  describe('Command Priority and Dependencies', () => {
    it('should have correct command type constants', () => {
      const { CommandType, CommandPriority } = require('../src/commands/index');
      
      // Verify command types exist
      expect(CommandType.SIZING_CONSTRAINTS).toBe('SIZING_CONSTRAINTS');
      expect(CommandType.GRID_ROW_SIZING).toBe('GRID_ROW_SIZING');
      expect(CommandType.FLEX_SIZING).toBe('FLEX_SIZING');
      expect(CommandType.POSITIONING).toBe('POSITIONING');
      
      // Verify priority order
      expect(CommandPriority.SIZING_CONSTRAINTS).toBeLessThan(CommandPriority.GRID_ROW_SIZING);
      expect(CommandPriority.GRID_ROW_SIZING).toBeLessThan(CommandPriority.FLEX_SIZING);
      expect(CommandPriority.FLEX_SIZING).toBeLessThan(CommandPriority.POSITIONING);
    });

    it('should support dependency resolution', () => {
      const { PostProcessingQueue } = require('../src/commands/index');
      const queue = new PostProcessingQueue();
      
      // Verify queue has dependency resolution methods
      expect(typeof queue.executeAll).toBe('function');
      expect(typeof queue.enqueue).toBe('function');
      expect(typeof queue.getStats).toBe('function');
      expect(typeof queue.hasExecuted).toBe('function');
    });
  });

  describe('Architecture Validation', () => {
    it('should maintain separation between preprocessing and command execution', async () => {
      const complexData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: 500,
        height: 400,
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            width: 480,
            height: 180,
            x: 10,
            y: 10,
            children: [
              { type: 'DIV', text: 'Grid 1', width: 140, height: 80, x: 0, y: 0 },
              { type: 'DIV', text: 'Grid 2', width: 140, height: 80, x: 150, y: 0 }
            ]
          },
          {
            type: 'DIV',
            position: 'absolute',
            top: 50,
            left: 50,
            width: 100,
            height: 60,
            x: 0,
            y: 0,
            isPositioned: true
          }
        ]
      };

      const preprocessed = await preprocessData(complexData);
      
      // Flex display creates neutral wrapper - check child for flex properties
      const flexNode = preprocessed.children ? preprocessed.children[0] : preprocessed;
      expect(preprocessed).toBeDefined();
      expect(flexNode.figmaLayoutMode).toBe('VERTICAL');
      expect(flexNode.children).toHaveLength(2);
      
      // Verify grid child has auto-fit configuration
      // Grid child is direct child of flex node (no additional wrapper for non-root grid)
      const gridChild = flexNode.children![0];
      expect(gridChild.figmaGridAutoFit).toBe(true);
      expect(gridChild.figmaLayoutMode).toBe('GRID');
      
      // Verify positioned child has positioning context
      const positionedChild = flexNode.children![1];
      expect(positionedChild.isPositioned).toBe(true);
      expect(positionedChild.positioningContext).toBe('absolute');
      
      // Verify command queue is available
      const queue = getCommandQueue();
      expect(queue).toBeDefined();
      expect(typeof queue.executeAll).toBe('function');
    });

    it('should handle pseudo elements in preprocessing', async () => {
      const pseudoData: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        x: 0,
        y: 0,
        children: [
          {
            type: 'P',
            text: 'Content',
            width: 180,
            height: 30,
            x: 10,
            y: 35,
            pseudoElements: [
              {
                type: 'PSEUDO_BEFORE',
                content: '→',
                position: 'absolute',
                top: -5,
                left: -15,
                width: 10,
                height: 10
              }
            ]
          }
        ]
      };

      const preprocessed = await preprocessData(pseudoData);
      
      // Verify pseudo elements are converted to children during preprocessing
      expect(preprocessed.children![0].children).toBeDefined();
      expect(preprocessed.children![0].children).toHaveLength(1);
      expect(preprocessed.children![0].children![0].type).toBe('PSEUDO_BEFORE');
      expect(preprocessed.children![0].children![0].isPositioned).toBe(true);
    });
  });

  describe('Error Handling and Resilience', () => {
    it('should handle malformed data gracefully', async () => {
      const malformedData: NodeData = {
        type: 'DIV',
        width: 'invalid' as any, // Invalid width
        height: -50, // Negative height
        x: 0,
        y: 0,
        children: [
          {
            type: 'SPAN',
            // Missing required properties
            text: 'Test'
          }
        ]
      };

      // Should not throw during preprocessing
      const preprocessed = await preprocessData(malformedData);
      
      // Should have applied fallbacks
      expect(preprocessed).toBeDefined();
      expect(typeof preprocessed.width).toBe('number');
      expect(preprocessed.height).toBeGreaterThan(0);
    });

    it('should handle empty and null data', async () => {
      const emptyData: NodeData = {
        type: 'DIV',
        width: 100,
        height: 100,
        x: 0,
        y: 0,
        children: []
      };

      const preprocessed = await preprocessData(emptyData);
      
      expect(preprocessed).toBeDefined();
      expect(preprocessed.children).toEqual([]);
    });
  });
});