import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Line Height Unit Conversion', () => {
  test('should convert pixel line height to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: '24px',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toEqual({
      value: 24,
      unit: 'PIXELS'
    });
  });

  test('should convert unitless line height to percentage', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: 1.5,
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toEqual({
      value: 150,
      unit: 'PERCENT'
    });
  });

  test('should convert percentage line height to Figma format', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: '120%',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toEqual({
      value: 120,
      unit: 'PERCENT'
    });
  });

  test('should convert em line height to pixels', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: '1.5em',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toEqual({
      value: 24, // 1.5 * 16
      unit: 'PIXELS'
    });
  });

  test('should handle normal line height by not setting lineHeightFigma', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: 'normal',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toBeUndefined();
  });

  test('should handle missing line height by not setting lineHeightFigma', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toBeUndefined();
  });

  test('should convert string number to percentage', () => {
    const input: NodeData = {
      type: 'P',
      text: 'Test text',
      lineHeight: '1.2',
      fontSize: 16,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    
    expect(result.lineHeightFigma).toEqual({
      value: 120,
      unit: 'PERCENT'
    });
  });
});