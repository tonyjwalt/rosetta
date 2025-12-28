import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Overflow Handling', () => {
  test('should convert overflow: visible to clipsContent: false', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 100,
      overflow: 'visible',
      display: 'block'
    };

    const result = preprocessData(input);
    
    expect(result.overflow).toBeUndefined();
    expect(result.clipsContent).toBe(false);
  });

  test('should convert overflow: hidden to clipsContent: true', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 100,
      overflow: 'hidden',
      display: 'block'
    };

    const result = preprocessData(input);
    
    expect(result.overflow).toBeUndefined();
    expect(result.clipsContent).toBe(true);
  });

  test('should convert overflow: scroll to clipsContent: true', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 100,
      overflow: 'scroll',
      display: 'block'
    };

    const result = preprocessData(input);
    
    expect(result.overflow).toBeUndefined();
    expect(result.clipsContent).toBe(true);
  });

  test('should convert overflow: auto to clipsContent: true', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 100,
      overflow: 'auto',
      display: 'block'
    };

    const result = preprocessData(input);
    
    expect(result.overflow).toBeUndefined();
    expect(result.clipsContent).toBe(true);
  });

  test('should not set clipsContent when overflow is not specified', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 100,
      display: 'block'
    };

    const result = preprocessData(input);
    
    expect(result.overflow).toBeUndefined();
    expect(result.clipsContent).toBeUndefined();
  });
});