import { getLayoutRule, calculateLayoutConfig } from '../src/layout-rules';
import { NodeData } from '../src/types';

describe('Inline Layout Rule', () => {
  test('inline display should have horizontal layout with wrap', () => {
    const rule = getLayoutRule('inline', 'block');
    
    expect(rule.layoutMode).toBe('HORIZONTAL');
    expect(rule.layoutWrap).toBe('WRAP');
    expect(rule.primaryAxisSizingMode).toBe('AUTO');
    expect(rule.counterAxisSizingMode).toBe('AUTO');
  });

  test('inline display should use HUG sizing', () => {
    const node: NodeData = { display: 'inline', parentDisplay: 'block' };
    const rule = getLayoutRule('inline', 'block');
    const sizing = rule.getSizing(node);
    
    expect(sizing.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(sizing.figmaLayoutSizingVertical).toBe('HUG');
    expect(sizing.figmaLayoutAlign).toBeUndefined();
    expect(sizing.figmaLayoutGrow).toBeUndefined();
  });

  test('inline layout config should enable auto-layout', () => {
    const node: NodeData = { display: 'inline', parentDisplay: 'block' };
    const config = calculateLayoutConfig(node);
    
    expect(config.layoutMode).toBe('HORIZONTAL');
    expect(config.layoutWrap).toBe('WRAP');
    expect(config.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(config.figmaLayoutSizingVertical).toBe('HUG');
  });
});