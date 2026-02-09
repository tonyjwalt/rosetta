import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Absolute Positioning', () => {
  describe('Position offset processing', () => {
    it('should convert position offset units to pixels', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        top: '20px',
        left: '10px',
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.top).toBe(20);
      expect(childNode.left).toBe(10);
      expect(childNode.isPositioned).toBe(true);
      expect(childNode.positioningContext).toBe('absolute');
    });

    it('should calculate computed position for absolute elements', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        top: 20,
        left: 10,
        width: 100,
        height: 100,
        x: 50,
        y: 30
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.cssTop).toBe(20);
      expect(childNode.cssLeft).toBe(10);
      expect(childNode.isPositioned).toBe(true);
      expect(childNode.positioningContext).toBe('absolute');
    });

    it('should handle right and bottom positioning', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        right: 20,
        bottom: 15,
        width: 100,
        height: 100,
        x: 100,
        y: 80
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.cssRight).toBe(20);
      expect(childNode.cssBottom).toBe(15);
      expect(childNode.isPositioned).toBe(true);
      expect(childNode.positioningContext).toBe('absolute');
    });
  });

  describe('Relative positioning', () => {
    it('should handle relative positioning with offsets', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'relative',
        top: 10,
        left: 5,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);

      expect(result.isPositioned).toBe(true);
      expect(result.positioningContext).toBe('relative');
      expect(result.cssTop).toBe(10);
      expect(result.cssLeft).toBe(5);
    });

    it('should normalize relative positioning without offsets to static', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'relative',
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);

      expect(result.position).toBe('static');
      expect(result.isPositioned).toBe(false);
    });
  });

  describe('Fixed and sticky positioning', () => {
    it('should handle fixed positioning', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'fixed',
        top: 0,
        right: 0,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Fixed positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.isPositioned).toBe(true);
      expect(childNode.positioningContext).toBe('fixed');
    });

    it('should handle sticky positioning', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'sticky',
        top: 10,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Sticky positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.isPositioned).toBe(true);
      expect(childNode.positioningContext).toBe('sticky');
    });
  });

  describe('Nested positioned elements', () => {
    it('should handle positioned elements within containers', () => {
      const input: NodeData = {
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
            y: 0
          }
        ]
      };

      const result = preprocessData(input);

      expect(result.position).toBe('static'); // No offsets, normalized to static
      expect(result.children![0].isPositioned).toBe(true);
      expect(result.children![0].positioningContext).toBe('absolute');
      expect(result.children![0].cssTop).toBe(20);
      expect(result.children![0].cssLeft).toBe(30);
    });
  });

  describe('Position offset validation', () => {
    it('should handle percentage units in position offsets', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        top: '10%',
        left: '20%',
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      // Percentage conversion depends on viewport/parent size
      expect(typeof childNode.top).toBe('number');
      expect(typeof childNode.left).toBe('number');
      expect(childNode.isPositioned).toBe(true);
    });

    it('should handle em units in position offsets', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        top: '2em',
        left: '1.5em',
        fontSize: 16,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.top).toBe(32); // 2 * 16
      expect(childNode.left).toBe(24); // 1.5 * 16
    });
  });

  describe('Z-index handling', () => {
    it('should preserve z-index for positioned elements', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        zIndex: 10,
        top: 0,
        left: 0,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);
      // Absolute positioning creates neutral wrapper, check child node
      const childNode = result.children![0];

      expect(childNode.zIndex).toBe(10);
      expect(childNode.isPositioned).toBe(true);
    });

    it('should clean up z-index for static elements', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'static',
        zIndex: 0,
        width: 100,
        height: 100,
        x: 0,
        y: 0
      };

      const result = preprocessData(input);

      expect(result.zIndex).toBeUndefined();
    });
  });
});