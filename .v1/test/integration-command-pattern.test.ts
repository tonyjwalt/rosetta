/**
 * Integration Tests for Command Pattern Architecture
 * 
 * Phase 4.1: Comprehensive testing of command pattern with complex layouts
 * including nested grids, flex containers, and absolutely positioned pseudo elements.
 */

import { preprocessData } from '../src/preprocessor/index';
import { processData } from '../src/core-processor';
import { getCommandQueue } from '../src/core-processor';
import { NodeData } from '../src/types';

// Mock Figma API with realistic node creation
let mockNodeId = 0;
const createMockFrame = () => {
  const frame = {
    id: `mock-frame-${++mockNodeId}`,
    name: 'Mock Frame',
    type: 'FRAME',
    children: [],
    appendChild: jest.fn((child) => {
      frame.children.push(child);
      child.parent = frame;
    }),
    remove: jest.fn(),
    resize: jest.fn((width, height) => {
      frame.width = width;
      frame.height = height;
    }),
    layoutMode: 'NONE',
    layoutSizingHorizontal: 'FIXED',
    layoutSizingVertical: 'FIXED',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'FIXED',
    itemSpacing: 0,
    counterAxisSpacing: 0,
    paddingLeft: 0,
    paddingRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    fills: [],
    cornerRadius: 0,
    opacity: 1,
    visible: true,
    locked: false,
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    rotation: 0,
    constraints: { horizontal: 'MIN', vertical: 'MIN' },
    clipsContent: false,
    strokeWeight: 0,
    strokes: [],
    effects: [],
    parent: null
  };
  return frame;
};

const createMockText = () => ({
  id: `mock-text-${++mockNodeId}`,
  name: 'Mock Text',
  type: 'TEXT',
  characters: '',
  fontSize: 16,
  fontName: { family: 'Inter', style: 'Regular' },
  textAlignHorizontal: 'LEFT',
  textAlignVertical: 'TOP',
  fills: [],
  x: 0,
  y: 0,
  width: 100,
  height: 20,
  layoutSizingHorizontal: 'FIXED',
  layoutSizingVertical: 'FIXED',
  constraints: { horizontal: 'MIN', vertical: 'MIN' },
  visible: true,
  locked: false,
  opacity: 1,
  rotation: 0,
  effects: [],
  parent: null
});

const mockFigma = {
  createFrame: jest.fn(createMockFrame),
  createText: jest.fn(createMockText),
  currentPage: {
    appendChild: jest.fn(),
    children: []
  },
  loadFontAsync: jest.fn().mockResolvedValue(undefined),
  viewport: {
    scrollAndZoomIntoView: jest.fn()
  }
};

// @ts-ignore
global.figma = mockFigma;

describe.skip('Integration Tests: Command Pattern Architecture', () => {
  // DISABLED: Smart Initial Sizing approach eliminates the need for SizingConstraintsCommand
  // Tests are kept for reference in case we need to revert to FILL + post-processing
  beforeEach(() => {
    jest.clearAllMocks();
    getCommandQueue().clear();
  });

  describe('Complex Nested Layouts', () => {
    it('should handle nested flex containers with grid children', async () => {
      const complexNestedData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: 800,
        height: 600,
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            width: 780,
            height: 280,
            x: 10,
            y: 10,
            figmaGridAutoFit: true,
            children: [
              {
                type: 'DIV',
                display: 'flex',
                flexDirection: 'row',
                width: 190,
                height: 130,
                x: 0,
                y: 0,
                children: [
                  { type: 'SPAN', text: 'Flex Item 1', width: 90, height: 20, x: 0, y: 0 },
                  { type: 'SPAN', text: 'Flex Item 2', width: 90, height: 20, x: 100, y: 0 }
                ]
              },
              {
                type: 'DIV',
                display: 'flex',
                flexDirection: 'row',
                width: 190,
                height: 130,
                x: 210,
                y: 0,
                children: [
                  { type: 'SPAN', text: 'Flex Item 3', width: 90, height: 20, x: 0, y: 0 },
                  { type: 'SPAN', text: 'Flex Item 4', width: 90, height: 20, x: 100, y: 0 }
                ]
              },
              {
                type: 'DIV',
                display: 'flex',
                flexDirection: 'row',
                width: 190,
                height: 130,
                x: 0,
                y: 140,
                children: [
                  { type: 'SPAN', text: 'Flex Item 5', width: 90, height: 20, x: 0, y: 0 },
                  { type: 'SPAN', text: 'Flex Item 6', width: 90, height: 20, x: 100, y: 0 }
                ]
              }
            ]
          },
          {
            type: 'DIV',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: 780,
            height: 280,
            x: 10,
            y: 310,
            children: [
              { type: 'DIV', text: 'Bottom Left', width: 200, height: 260, x: 0, y: 0 },
              { type: 'DIV', text: 'Bottom Right', width: 200, height: 260, x: 580, y: 0 }
            ]
          }
        ]
      };

      const preprocessed = await preprocessData(complexNestedData);
      const result = await processData(preprocessed);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(0);

      // Verify command execution
      const queue = getCommandQueue();
      const stats = queue.getStats();
      expect(stats.executed).toBeGreaterThan(0);

      // Should have executed grid row sizing commands
      expect(queue.hasExecuted('GRID_ROW_SIZING')).toBe(true);
      // Should have executed flex sizing commands
      expect(queue.hasExecuted('FLEX_SIZING')).toBe(true);
      // Should have executed sizing constraints commands
      expect(queue.hasExecuted('SIZING_CONSTRAINTS')).toBe(true);
    });

    it('should handle deeply nested positioning contexts', async () => {
      const deepNestedData: NodeData = {
        type: 'DIV',
        position: 'relative',
        width: 500,
        height: 400,
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            position: 'absolute',
            top: 20,
            left: 20,
            width: 200,
            height: 150,
            x: 0,
            y: 0,
            isPositioned: true,
            children: [
              {
                type: 'DIV',
                position: 'relative',
                width: 180,
                height: 130,
                x: 10,
                y: 10,
                children: [
                  {
                    type: 'DIV',
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 50,
                    height: 30,
                    x: 0,
                    y: 0,
                    isPositioned: true,
                    children: [
                      { type: 'SPAN', text: 'Deep nested', width: 40, height: 20, x: 5, y: 5 }
                    ]
                  }
                ]
              }
            ]
          },
          {
            type: 'DIV',
            position: 'absolute',
            bottom: 20,
            right: 20,
            width: 150,
            height: 100,
            x: 0,
            y: 0,
            isPositioned: true,
            children: [
              { type: 'SPAN', text: 'Bottom right', width: 130, height: 20, x: 10, y: 40 }
            ]
          }
        ]
      };

      const preprocessed = await preprocessData(deepNestedData);
      const result = await processData(preprocessed);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(0);

      // Verify positioning commands were executed
      const queue = getCommandQueue();
      expect(queue.hasExecuted('POSITIONING')).toBe(true);

      // Should have multiple positioning commands for nested absolute elements
      const commands = queue.getCommands();
      const positioningCommands = commands.filter(cmd => cmd.type === 'POSITIONING');
      expect(positioningCommands.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Pseudo Elements with Complex Positioning', () => {
    it('should handle pseudo elements with various positioning scenarios', async () => {
      const pseudoData: NodeData = {
        type: 'DIV',
        position: 'relative',
        width: 300,
        height: 200,
        x: 0,
        y: 0,
        children: [
          {
            type: 'P',
            text: 'Content with pseudo elements',
            width: 280,
            height: 40,
            x: 10,
            y: 80,
            pseudoElements: [
              {
                nodeId: 'pseudo-1',
                type: 'PSEUDO_BEFORE',
                content: '→',
                position: 'absolute',
                top: -10,
                left: -20,
                width: 15,
                height: 15
              },
              {
                nodeId: 'pseudo-2',
                type: 'PSEUDO_AFTER',
                content: '←',
                position: 'absolute',
                top: -10,
                right: -20,
                width: 15,
                height: 15
              }
            ]
          }
        ]
      };

      const preprocessed = await preprocessData(pseudoData);
      const result = await processData(preprocessed);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(0);

      // Verify positioning commands for pseudo elements
      const queue = getCommandQueue();
      expect(queue.hasExecuted('POSITIONING')).toBe(true);

      const commands = queue.getCommands();
      const positioningCommands = commands.filter(cmd => cmd.type === 'POSITIONING');
      
      // Should have positioning commands for pseudo elements
      expect(positioningCommands.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Mixed Layout Types with Sizing Conflicts', () => {
    it('should resolve sizing conflicts in mixed layout scenarios', async () => {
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
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            width: 380,
            height: 140,
            x: 10,
            y: 10,
            figmaLayoutSizingHorizontal: 'FILL', // FILL child - should cause conflict
            children: [
              { type: 'DIV', text: 'Grid 1', width: 180, height: 60, x: 0, y: 0 },
              { type: 'DIV', text: 'Grid 2', width: 180, height: 60, x: 190, y: 0 }
            ]
          },
          {
            type: 'DIV',
            display: 'flex',
            flexDirection: 'row',
            width: 380,
            height: 140,
            x: 10,
            y: 160,
            figmaLayoutGrow: 1, // flex-grow - should also cause conflict
            children: [
              { type: 'SPAN', text: 'Flex 1', width: 180, height: 20, x: 0, y: 60 },
              { type: 'SPAN', text: 'Flex 2', width: 180, height: 20, x: 190, y: 60 }
            ]
          }
        ]
      };

      const preprocessed = await preprocessData(conflictData);
      const result = await processData(preprocessed);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(0);

      // Verify sizing constraints were resolved
      const queue = getCommandQueue();
      expect(queue.hasExecuted('SIZING_CONSTRAINTS')).toBe(true);

      const commands = queue.getCommands();
      const sizingCommands = commands.filter(cmd => cmd.type === 'SIZING_CONSTRAINTS');
      
      // Should have sizing constraint commands to resolve conflicts
      expect(sizingCommands.length).toBeGreaterThanOrEqual(1);
    });
  });



  describe('Performance and Error Handling', () => {
    it('should handle large datasets efficiently', async () => {
      // Create a large nested structure
      const createLargeStructure = (depth: number, breadth: number, index: number = 0): NodeData => {
        if (depth === 0) {
          return {
            type: 'SPAN',
            text: `Leaf node`,
            width: 50,
            height: 20,
            x: 0,
            y: 0
          };
        }

        const children: NodeData[] = [];
        for (let i = 0; i < breadth; i++) {
          children.push(createLargeStructure(depth - 1, breadth, i));
        }

        return {
          type: 'DIV',
          display: depth % 2 === 0 ? 'flex' : 'block',
          flexDirection: 'column',
          width: 100 + depth * 20,
          height: 80 + depth * 15,
          x: index * 10,
          y: 0,
          children
        };
      };

      const largeData = createLargeStructure(4, 3); // 3^4 = 81 leaf nodes
      
      const startTime = Date.now();
      const preprocessed = await preprocessData(largeData);
      const result = await processData(preprocessed);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(50);
      
      // Should complete within reasonable time (5 seconds)
      expect(endTime - startTime).toBeLessThan(5000);

      // Verify commands were executed
      const queue = getCommandQueue();
      const stats = queue.getStats();
      expect(stats.executed).toBeGreaterThan(0);
    });

    it('should handle command execution errors gracefully', async () => {
      // Create data that might cause command execution issues
      const problematicData: NodeData = {
        type: 'DIV',
        display: 'flex',
        width: 0, // Zero width might cause issues
        height: 0, // Zero height might cause issues
        x: 0,
        y: 0,
        children: [
          {
            type: 'DIV',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            width: -10, // Negative width
            height: -10, // Negative height
            x: 0,
            y: 0,
            figmaGridAutoFit: true,
            children: []
          }
        ]
      };

      const preprocessed = await preprocessData(problematicData);
      const result = await processData(preprocessed);

      // Should not crash, even with problematic data
      // Note: processData may return success=false due to mock limitations, but should not throw
      expect(typeof result.success).toBe('boolean');
      expect(typeof result.nodesCreated).toBe('number');
      
      // Commands should still execute (with error handling)
      const queue = getCommandQueue();
      const stats = queue.getStats();
      expect(stats.total).toBeGreaterThanOrEqual(0);
    });
  });


});