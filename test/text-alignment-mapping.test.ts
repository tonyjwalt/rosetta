import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Text Alignment CSS-to-Figma Mapping', () => {
  test('should convert left alignment to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'left',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('LEFT');
  });

  test('should convert start alignment to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'start',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('LEFT');
  });

  test('should convert center alignment to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'center',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('CENTER');
  });

  test('should convert right alignment to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'right',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('RIGHT');
  });

  test('should convert end alignment to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'end',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('RIGHT');
  });

  test('should handle justify alignment with fallback', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      textAlign: 'justify',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.textAlignFigma).toBe('LEFT');
  });

  test('should handle missing textAlign by using default center alignment', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    // Default textAlign is 'center', so textAlignFigma should be 'CENTER'
    expect(result.textAlignFigma).toBe('CENTER');
  });
});