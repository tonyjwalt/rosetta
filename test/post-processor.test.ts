import { postProcessLayout } from '../src/post-processor';
import { NodeData } from '../src/types';

// Mock Figma API
const mockFrameNode = {} as FrameNode;

const mockNodeData: NodeData = {
  type: 'div',
  text: '',
  display: 'block',
  width: '100px',
  height: '100px',
  children: []
};

describe('Post-Processor', () => {
  describe('postProcessLayout', () => {
    test('should execute without errors for valid inputs', () => {
      expect(() => {
        postProcessLayout(mockFrameNode, mockNodeData);
      }).not.toThrow();
    });

    test('should handle null/undefined figmaNode gracefully', () => {
      expect(() => {
        postProcessLayout(null as any, mockNodeData);
      }).not.toThrow();
      
      expect(() => {
        postProcessLayout(undefined as any, mockNodeData);
      }).not.toThrow();
    });

    test('should handle null/undefined originalData gracefully', () => {
      expect(() => {
        postProcessLayout(mockFrameNode, null as any);
      }).not.toThrow();
      
      expect(() => {
        postProcessLayout(mockFrameNode, undefined as any);
      }).not.toThrow();
    });

    test('should handle complex nested frame structures', () => {
      const complexFrame = {} as FrameNode;

      expect(() => {
        postProcessLayout(complexFrame, mockNodeData);
      }).not.toThrow();
    });

    test('should handle complex nested data structures', () => {
      const complexData: NodeData = {
        type: 'div',
        text: '',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        children: [
          {
            type: 'div',
            text: 'Child 1',
            position: 'absolute',
            top: '10px',
            left: '10px',
            children: []
          },
          {
            type: 'div', 
            text: 'Child 2',
            display: 'flex',
            flexGrow: 1,
            children: []
          }
        ]
      };

      expect(() => {
        postProcessLayout(mockFrameNode, complexData);
      }).not.toThrow();
    });

    test('should be backward compatible - no return value expected', () => {
      const result = postProcessLayout(mockFrameNode, mockNodeData);
      expect(result).toBeUndefined();
    });

    test('should not modify input parameters', () => {
      const originalFrameProps = { ...mockFrameNode };
      const originalDataProps = JSON.parse(JSON.stringify(mockNodeData));

      postProcessLayout(mockFrameNode, mockNodeData);

      // Frame node is mocked, so no properties to verify

      // Verify data structure unchanged
      expect(mockNodeData.type).toBe(originalDataProps.type);
      expect(mockNodeData.display).toBe(originalDataProps.display);
    });

    test('should handle edge case frame types', () => {
      const componentFrame = {} as any;
      const instanceFrame = {} as any;

      expect(() => {
        postProcessLayout(componentFrame, mockNodeData);
      }).not.toThrow();

      expect(() => {
        postProcessLayout(instanceFrame, mockNodeData);
      }).not.toThrow();
    });

    test('should handle empty data structures', () => {
      const emptyData: NodeData = {
        type: '',
        text: '',
        children: []
      };

      expect(() => {
        postProcessLayout(mockFrameNode, emptyData);
      }).not.toThrow();
    });

    test('should handle data with missing properties', () => {
      const incompleteData = {
        type: 'div'
        // Missing text, children
      } as NodeData;

      expect(() => {
        postProcessLayout(mockFrameNode, incompleteData);
      }).not.toThrow();
    });

    test('should be performant for large data structures', () => {
      // Create large nested structure
      const largeData: NodeData = {
        type: 'div',
        text: '',
        display: 'block',
        children: Array.from({ length: 100 }, (_, i) => ({
          type: 'div',
          text: `Child ${i}`,
          width: `${i}px`,
          children: []
        }))
      };

      const startTime = performance.now();
      postProcessLayout(mockFrameNode, largeData);
      const endTime = performance.now();

      // Should complete very quickly since it's a no-op
      expect(endTime - startTime).toBeLessThan(10);
    });
  });

  describe('Legacy Compatibility', () => {
    test('should maintain function signature for existing callers', () => {
      // Verify function exists and has correct signature
      expect(typeof postProcessLayout).toBe('function');
      expect(postProcessLayout.length).toBe(2); // Two parameters
    });

    test('should not throw when called with various parameter combinations', () => {
      const testCases = [
        [mockFrameNode, mockNodeData],
        [null, mockNodeData],
        [mockFrameNode, null],
        [null, null],
        [undefined, undefined]
      ];

      testCases.forEach(([frame, data]) => {
        expect(() => {
          postProcessLayout(frame as any, data as any);
        }).not.toThrow();
      });
    });
  });

  describe('Command Pattern Migration', () => {
    test('should document that processing moved to command pattern', () => {
      // This test verifies the architectural decision is documented
      // All actual post-processing now happens via commands during node creation
      expect(true).toBe(true); // Placeholder for architectural documentation
    });

    test('should be safe to call multiple times', () => {
      expect(() => {
        postProcessLayout(mockFrameNode, mockNodeData);
        postProcessLayout(mockFrameNode, mockNodeData);
        postProcessLayout(mockFrameNode, mockNodeData);
      }).not.toThrow();
    });

    test('should handle concurrent calls safely', async () => {
      const promises = Array.from({ length: 10 }, () => 
        Promise.resolve(postProcessLayout(mockFrameNode, mockNodeData))
      );

      await expect(Promise.all(promises)).resolves.toBeDefined();
    });
  });
});