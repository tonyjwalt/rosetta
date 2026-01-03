import { createImageNode } from '../src/node-factory';
import { NodeData } from '../src/types';

// Mock Figma API
const mockRectangle = {
  name: '',
  resize: jest.fn(),
  fills: [],
  cornerRadius: 0,
  opacity: 1,
  strokes: [],
  strokeWeight: 0,
  dashPattern: undefined,
  effects: []
};

(global as any).figma = {
  createRectangle: jest.fn(() => mockRectangle)
};

// Mock utils functions
jest.mock('../src/utils', () => ({
  parseColor: jest.fn((color: string) => ({ r: 0.5, g: 0.5, b: 0.5 })),
  parseBoxShadow: jest.fn((shadow: string) => [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.15 }, offset: { x: 0, y: 4 }, radius: 12, spread: 0 }]),
  isPositiveNumber: jest.fn((value: any) => typeof value === 'number' && value > 0)
}));

describe('IMG Element Properties', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock rectangle properties
    Object.assign(mockRectangle, {
      name: '',
      fills: [],
      cornerRadius: 0,
      opacity: 1,
      strokes: [],
      strokeWeight: 0,
      dashPattern: undefined,
      effects: []
    });
  });

  describe('Box Shadow Support', () => {
    test('applies box shadow to IMG elements', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        boxShadow: 'rgba(0, 0, 0, 0.15) 0px 4px 12px 0px'
      };

      await createImageNode(data);

      expect(mockRectangle.effects).toEqual([{
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 0.15 },
        offset: { x: 0, y: 4 },
        radius: 12,
        spread: 0
      }]);
    });

    test('does not apply box shadow when not provided', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc'
      };

      await createImageNode(data);

      expect(mockRectangle.effects).toEqual([]);
    });
  });

  describe('Border/Stroke Support', () => {
    test('applies solid border to IMG elements', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        borderWidth: 2,
        borderColor: '#000000'
      };

      await createImageNode(data);

      expect(mockRectangle.strokes).toEqual([{
        type: 'SOLID',
        color: { r: 0.5, g: 0.5, b: 0.5 }
      }]);
      expect(mockRectangle.strokeWeight).toBe(2);
    });

    test('applies dashed border to IMG elements', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        borderWidth: 1,
        borderColor: '#ff0000',
        dashPattern: [3, 2]
      };

      await createImageNode(data);

      expect(mockRectangle.strokes).toEqual([{
        type: 'SOLID',
        color: { r: 0.5, g: 0.5, b: 0.5 }
      }]);
      expect(mockRectangle.strokeWeight).toBe(1);
      expect(mockRectangle.dashPattern).toEqual([3, 2]);
    });

    test('uses default border color when not provided', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        borderWidth: 1
      };

      await createImageNode(data);

      expect(mockRectangle.strokes).toEqual([{
        type: 'SOLID',
        color: { r: 0.5, g: 0.5, b: 0.5 }
      }]);
    });

    test('does not apply border when borderWidth is not positive', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        borderWidth: 0,
        borderColor: '#000000'
      };

      await createImageNode(data);

      expect(mockRectangle.strokes).toEqual([]);
      expect(mockRectangle.strokeWeight).toBe(0);
    });
  });

  describe('Combined Properties', () => {
    test('applies both box shadow and border together', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        boxShadow: 'rgba(0, 0, 0, 0.15) 0px 4px 12px 0px',
        borderWidth: 2,
        borderColor: '#000000'
      };

      await createImageNode(data);

      // Both properties should be applied
      expect(mockRectangle.effects).toEqual([{
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 0.15 },
        offset: { x: 0, y: 4 },
        radius: 12,
        spread: 0
      }]);
      expect(mockRectangle.strokes).toEqual([{
        type: 'SOLID',
        color: { r: 0.5, g: 0.5, b: 0.5 }
      }]);
      expect(mockRectangle.strokeWeight).toBe(2);
    });
  });

  describe('Existing Properties (Regression Tests)', () => {
    test('still applies basic image properties', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Test Image',
        width: 200,
        height: 150,
        imagePlaceholderColor: '#cccccc',
        borderRadius: 8,
        opacity: 0.8
      };

      await createImageNode(data);

      expect(mockRectangle.name).toBe('Test Image');
      expect(mockRectangle.resize).toHaveBeenCalledWith(200, 150);
      expect(mockRectangle.fills).toEqual([{
        type: 'SOLID',
        color: { r: 0.5, g: 0.5, b: 0.5 }
      }]);
      expect(mockRectangle.cornerRadius).toBe(8);
      expect(mockRectangle.opacity).toBe(0.8);
    });

    test('handles missing optional properties gracefully', async () => {
      const data: NodeData = {
        type: 'IMAGE_RECTANGLE',
        name: 'Minimal Image',
        width: 100,
        height: 100,
        imagePlaceholderColor: '#ffffff'
      };

      await createImageNode(data);

      expect(mockRectangle.name).toBe('Minimal Image');
      expect(mockRectangle.resize).toHaveBeenCalledWith(100, 100);
      expect(mockRectangle.cornerRadius).toBe(0);
      expect(mockRectangle.opacity).toBe(1);
      expect(mockRectangle.strokes).toEqual([]);
      expect(mockRectangle.effects).toEqual([]);
    });
  });
});