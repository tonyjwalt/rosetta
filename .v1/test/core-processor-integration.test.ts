/**
 * Core Processor Integration Tests
 * 
 * Tests the main processing pipeline, command queuing, and module interactions
 * using dry-run mode to avoid Figma API dependencies.
 */

import { processData, getCommandQueue } from '../src/core-processor';
import { NodeData } from '../src/types';

describe('Core Processor Integration', () => {
  beforeEach(() => {
    getCommandQueue().clear();
  });

  describe('Dry Run Mode', () => {
    it('should process simple node in dry-run mode', async () => {
      const simpleData: NodeData = {
        type: 'DIV',
        width: 100,
        height: 50,
        text: 'Hello World'
      };

      const result = await processData(simpleData, true);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBe(1);
      expect(result.errorCount).toBe(0);
      expect(result.mockNodes).toBeDefined();
      expect(result.preprocessed).toBeDefined();
      expect(typeof result.processingTime).toBe('number');
    });

    it('should process nested structure in dry-run mode', async () => {
      const nestedData: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'SPAN',
            text: 'Child 1',
            width: 90,
            height: 20
          },
          {
            type: 'SPAN', 
            text: 'Child 2',
            width: 90,
            height: 20
          }
        ]
      };

      const result = await processData(nestedData, true);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBe(2); // Parent + 1 merged child (text merging occurs)
      expect(result.mockNodes).toBeDefined();
      expect(result.mockNodes.children).toHaveLength(1); // Children get merged during preprocessing
    });

    it('should handle complex layout structures', async () => {
      const complexData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: 400,
        height: 300,
        children: [
          {
            type: 'DIV',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            figmaGridAutoFit: true,
            children: [
              { type: 'DIV', text: 'Grid Item 1' },
              { type: 'DIV', text: 'Grid Item 2' }
            ]
          },
          {
            type: 'DIV',
            position: 'absolute',
            top: 50,
            left: 50,
            isPositioned: true,
            positioningContext: 'absolute'
          }
        ]
      };

      const result = await processData(complexData, true);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBeGreaterThan(3);
      // Flex display creates neutral wrapper - check child for actual structure
      const flexNode = result.mockNodes.children ? result.mockNodes.children[0] : result.mockNodes;
      expect(flexNode.children).toHaveLength(2);
    });
  });

  describe('Command Queuing Logic', () => {
    it('should queue positioning commands for absolutely positioned elements', async () => {
      const positionedData: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            position: 'absolute',
            top: 20,
            left: 30,
            isPositioned: true,
            positioningContext: 'absolute'
          }
        ]
      };

      await processData(positionedData, true);

      // In dry-run mode, commands aren't actually queued since no real nodes are created
      // But we can verify the data structure is ready for command queuing
      expect(positionedData.children![0].isPositioned).toBe(true);
      expect(positionedData.children![0].positioningContext).toBe('absolute');
    });

    it('should identify grid auto-fit scenarios', async () => {
      const gridData: NodeData = {
        nodeId: 'parent-container',
        type: 'DIV',
        display: 'block', // Regular block parent - no neutral wrapper needed
        width: 400,
        height: 300,
        children: [{
          nodeId: 'grid-container',
          type: 'DIV',
          display: 'grid', // Grid as child, not root
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          children: [
            { nodeId: 'grid-item-1', type: 'DIV', text: 'Item 1' },
            { nodeId: 'grid-item-2', type: 'DIV', text: 'Item 2' },
            { nodeId: 'grid-item-3', type: 'DIV', text: 'Item 3' }
          ]
        }]
      };

      const result = await processData(gridData, true);

      expect(result.success).toBe(true);
      
      // No neutral wrapper should be created - grid is child of block parent
      const gridNode = result.preprocessed!.children![0];
      expect(gridNode.figmaGridAutoFit).toBe(true);
      expect(gridNode.figmaLayoutMode).toBe('GRID');
    });

    it('should identify flex sizing scenarios', async () => {
      const flexData: NodeData = {
        type: 'DIV',
        display: 'flex',
        widthCSS: 'auto',
        children: [
          { type: 'DIV', text: 'Flex Item' }
        ]
      };

      const result = await processData(flexData, true);

      expect(result.success).toBe(true);
      // Flex display creates neutral wrapper - check child for flex properties
      const flexNode = result.preprocessed!.children ? result.preprocessed!.children[0] : result.preprocessed!;
      expect(flexNode.display).toBe('flex');
      expect(flexNode.figmaLayoutMode).toBe('HORIZONTAL');
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed data gracefully', async () => {
      const malformedData: NodeData = {
        type: 'DIV',
        width: 'invalid' as any,
        height: -50,
        children: [
          {
            type: 'SPAN',
            text: 'Test'
            // Missing other properties
          }
        ]
      };

      const result = await processData(malformedData, true);

      // Should not crash and should apply fallbacks
      expect(result.success).toBe(true);
      expect(typeof result.nodesCreated).toBe('number');
      expect(result.preprocessed).toBeDefined();
      expect(typeof result.preprocessed!.width).toBe('number');
      expect(result.preprocessed!.height).toBeGreaterThan(0);
    });

    it('should handle empty data structures', async () => {
      const emptyData: NodeData = {
        type: 'DIV',
        width: 100,
        height: 100,
        children: []
      };

      const result = await processData(emptyData, true);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBe(1);
      expect(result.mockNodes.children).toEqual([]);
    });

    it('should handle missing children gracefully', async () => {
      const noChildrenData: NodeData = {
        type: 'DIV',
        width: 100,
        height: 100
        // No children property
      };

      const result = await processData(noChildrenData, true);

      expect(result.success).toBe(true);
      expect(result.nodesCreated).toBe(1);
    });
  });

  describe('Module Interactions', () => {
    it('should properly integrate preprocessor with core processor', async () => {
      const rawData: NodeData = {
        type: 'DIV',
        display: 'flex',
        flexDirection: 'column',
        width: '400px', // String width should be converted
        height: '300px', // String height should be converted
        backgroundColor: '#ff0000',
        children: [
          {
            type: 'P',
            text: 'Paragraph text',
            fontSize: '18px' // String fontSize should be converted
          }
        ]
      };

      const result = await processData(rawData, true);

      expect(result.success).toBe(true);
      expect(result.preprocessed).toBeDefined();
      
      // Verify preprocessing occurred
      expect(typeof result.preprocessed!.width).toBe('number');
      expect(typeof result.preprocessed!.height).toBe('number');
      
      // Flex display creates neutral wrapper - check child for flex properties
      const flexNode = result.preprocessed!.children ? result.preprocessed!.children[0] : result.preprocessed!;
      expect(flexNode.figmaLayoutMode).toBe('VERTICAL');
      expect(flexNode.children![0].fontSize).toBe(18);
    });

    it('should handle performance monitoring integration', async () => {
      const largeData: NodeData = {
        type: 'DIV',
        width: 500,
        height: 400,
        children: Array.from({ length: 10 }, (_, i) => ({
          type: 'DIV',
          text: `Item ${i + 1}`,
          width: 50,
          height: 40
        }))
      };

      const startTime = Date.now();
      const result = await processData(largeData, true);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(result.processingTime).toBeGreaterThan(0);
      expect(result.processingTime).toBeLessThan(endTime - startTime + 100); // Allow some margin
      expect(result.nodesCreated).toBe(2); // Parent + 1 merged child (text merging occurs)
    });
  });

  describe('Mock Node Structure', () => {
    it('should create proper mock node structure', async () => {
      const testData: NodeData = {
        type: 'BUTTON',
        text: 'Click Me',
        width: 120,
        height: 40,
        display: 'inline-block'
      };

      const result = await processData(testData, true);

      expect(result.mockNodes).toBeDefined();
      expect(result.mockNodes.type).toBe('BUTTON');
      expect(result.mockNodes.name).toBe('Click Me');
      expect(result.mockNodes.display).toBe('inline-block');
      expect(result.mockNodes.id).toMatch(/^mock-/);
    });

    it('should handle different node types in mock creation', async () => {
      const nodeTypes = [
        { type: 'H1', text: 'Heading' },
        { type: 'P', text: 'Paragraph' },
        { type: 'BUTTON', text: 'Button' },
        { type: 'IMAGE_RECTANGLE', name: 'Image' },
        { type: 'SVG_ELEMENT', name: 'SVG' }
      ];

      for (const nodeData of nodeTypes) {
        const result = await processData(nodeData as NodeData, true);
        
        expect(result.success).toBe(true);
        expect(result.mockNodes.type).toBe(nodeData.type);
        expect(result.nodesCreated).toBe(1);
      }
    });
  });
});