import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Semantic Node Type Handling', () => {
  test('should preserve type property through preprocessing', () => {
    const buttonData: NodeData = {
      type: 'BUTTON',
      text: 'Click me',
      width: 120,
      height: 40
    };

    const processed = preprocessData(buttonData);
    expect(processed.type).toBe('BUTTON');
    expect(processed.text).toBe('Click me');
  });

  test('should handle heading tags', () => {
    const headingData: NodeData = {
      type: 'H1',
      text: 'Main Title',
      fontSize: 32,
      fontWeight: '700'
    };

    const processed = preprocessData(headingData);
    expect(processed.type).toBe('H1');
    expect(processed.fontSize).toBe(32);
    expect(processed.fontWeight).toBe('700');
  });

  test('should handle paragraph tags', () => {
    const paragraphData: NodeData = {
      type: 'P',
      text: 'This is a paragraph with some text content.',
      lineHeight: '1.5'
    };

    const processed = preprocessData(paragraphData);
    expect(processed.type).toBe('P');
    expect(processed.text).toBe('This is a paragraph with some text content.');
  });

  test('should handle div containers without specific type', () => {
    const divData: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      backgroundColor: '#f0f0f0'
    };

    const processed = preprocessData(divData);
    expect(processed.type).toBe('DIV');
    expect(processed.backgroundColor).toBe('#f0f0f0');
  });

  test('should handle all heading levels', () => {
    const headingLevels = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'];
    
    headingLevels.forEach(level => {
      const headingData: NodeData = {
        type: level,
        text: `${level} Heading`
      };

      const processed = preprocessData(headingData);
      expect(processed.type).toBe(level);
    });
  });
});