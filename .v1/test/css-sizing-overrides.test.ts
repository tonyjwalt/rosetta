import { calculateLayoutConfig } from '../src/layout-rules';
import { NodeData } from '../src/types';

describe('CSS Sizing Overrides', () => {
  test('fit-content overrides block default to HUG', () => {
    const node: NodeData = {
      display: 'block',
      widthCSS: 'fit-content',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    expect(config.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(config.figmaLayoutSizingVertical).toBe('HUG');
  });
  
  test('max-content overrides to HUG', () => {
    const node: NodeData = {
      display: 'block',
      widthCSS: 'max-content',
      heightCSS: 'max-content',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    expect(config.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(config.figmaLayoutSizingVertical).toBe('HUG');
  });
  
  test('100% overrides to FILL', () => {
    const node: NodeData = {
      display: 'inline-block',
      widthCSS: '100%',
      heightCSS: '100%',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    expect(config.figmaLayoutSizingHorizontal).toBe('FILL');
    expect(config.figmaLayoutSizingVertical).toBe('FILL');
  });
  
  test('auto preserves display defaults', () => {
    const node: NodeData = {
      display: 'block',
      widthCSS: 'auto',
      heightCSS: 'auto',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    // Should preserve block defaults: FILL horizontal, HUG vertical
    expect(config.figmaLayoutSizingHorizontal).toBe('FILL');
    expect(config.figmaLayoutSizingVertical).toBe('HUG');
  });
});