import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('CSS Grid Support', () => {
  test('detects grid container and sets grid layout', () => {
    const input: NodeData = {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gridGap: 20,
      width: 800,
      height: 400,
      children: []
    };
    
    const result = preprocessData(input);
    
    expect(result.figmaLayoutMode).toBe('GRID');
    expect(result.figmaPrimaryAxisSizingMode).toBe('AUTO');
    expect(result.figmaCounterAxisSizingMode).toBe('AUTO');
    expect(result.figmaGridColumnGap).toBe(20);
    expect(result.figmaGridRowGap).toBe(20);
    expect(result.figmaGridMinWidth).toBe(300);
    expect(result.figmaGridLayoutGrow).toBe(1);
  });
  
  test('processes grid gap properties', () => {
    const input: NodeData = {
      display: 'grid',
      gridGap: 20,
      gridColumnGap: 10,
      gridRowGap: 15,
      width: 400,
      height: 300,
      children: []
    };
    
    const result = preprocessData(input);
    
    expect(result.figmaLayoutMode).toBe('GRID');
    expect(result.figmaGridColumnGap).toBe(10); // gridColumnGap takes precedence
    expect(result.figmaGridRowGap).toBe(15);
  });
  
  test('handles grid without minmax', () => {
    const input: NodeData = {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      width: 600,
      height: 200,
      children: []
    };
    
    const result = preprocessData(input);
    
    expect(result.figmaLayoutMode).toBe('GRID');
    expect(result.figmaGridMinWidth).toBeUndefined();
  });
});