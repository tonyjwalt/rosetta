import { preprocessData } from '../src/preprocessor';
import { NodeData } from '../src/types';

describe('Text-Align Wrapper Inheritance', () => {
  test('wrapper should inherit textAlign from wrapped element', () => {
    const input: NodeData = {
      type: 'DIV',
      textAlign: 'center',
      margin: { top: 10, right: 0, bottom: 0, left: 0 },
      width: 100,
      height: 50
    };
    
    const result = preprocessData(input);
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.textAlign).toBe('center'); // ← Currently fails
  });

  test('inline-block elements with textAlign center should get counterAxisAlignItems CENTER', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'inline-block',
      textAlign: 'center',
      width: 100,
      height: 50
    };
    
    const result = preprocessData(input);
    expect(result.counterAxisAlignItems).toBe('CENTER'); // ← Currently fails
  });

  test('SVG child should be centered when parent DIV has textAlign center', () => {
    const input: NodeData = {
      type: 'DIV', // node-87
      textAlign: 'center',
      margin: { top: 10, right: 0, bottom: 0, left: 0 },
      width: 200,
      height: 100,
      children: [
        {
          type: 'SVG', // node-88
          display: 'inline-block',
          width: 50,
          height: 50
        }
      ]
    };
    
    const result = preprocessData(input);
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.counterAxisAlignItems).toBe('CENTER'); // ← Currently fails
  });

  test('block elements with textAlign center still work (no regression)', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'block',
      textAlign: 'center',
      width: 100,
      height: 50
    };
    
    const result = preprocessData(input);
    expect(result.counterAxisAlignItems).toBe('CENTER');
  });

  test('wrapper inherits inline-block display from wrapped element', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'inline-block',
      textAlign: 'center',
      margin: { top: 10, right: 0, bottom: 0, left: 0 },
      width: 100,
      height: 50
    };
    
    const result = preprocessData(input);
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.display).toBe('inline-block'); // ← Currently fails
  });

  test('complex display types get simplified to block for wrappers', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      textAlign: 'center',
      margin: { top: 10, right: 0, bottom: 0, left: 0 },
      width: 100,
      height: 50
    };
    
    const result = preprocessData(input);
    // Flex display triggers neutral wrapper, so check the margin wrapper inside
    const marginWrapper = result.children?.[0];
    expect(marginWrapper?.type).toBe('DIV_WRAPPER');
    expect(marginWrapper?.display).toBe('block');
    expect(marginWrapper?.textAlign).toBe('center');
  });
});