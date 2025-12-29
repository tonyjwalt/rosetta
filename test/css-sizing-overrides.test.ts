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
    
    expect(config.layoutSizingHorizontal).toBe('HUG');
    expect(config.layoutSizingVertical).toBe('HUG');
  });
  
  test('max-content overrides to HUG', () => {
    const node: NodeData = {
      display: 'block',
      widthCSS: 'max-content',
      heightCSS: 'max-content',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    expect(config.layoutSizingHorizontal).toBe('HUG');
    expect(config.layoutSizingVertical).toBe('HUG');
  });
  
  test('100% overrides to FILL', () => {
    const node: NodeData = {
      display: 'inline-block',
      widthCSS: '100%',
      heightCSS: '100%',
      parentDisplay: 'block'
    };
    
    const config = calculateLayoutConfig(node);
    
    expect(config.layoutSizingHorizontal).toBe('FILL');
    expect(config.layoutSizingVertical).toBe('FILL');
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
    expect(config.layoutSizingHorizontal).toBe('FILL');
    expect(config.layoutSizingVertical).toBe('HUG');
  });
});