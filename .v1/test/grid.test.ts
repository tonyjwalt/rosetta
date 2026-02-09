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
    
    // Grid display creates neutral wrapper, check child node for grid properties
    const gridNode = result.children?.[0];
    expect(gridNode).toBeDefined();
    expect(gridNode!.figmaLayoutMode).toBe('GRID');
    expect(gridNode!.figmaPrimaryAxisSizingMode).toBe('AUTO');
    expect(gridNode!.figmaCounterAxisSizingMode).toBe('AUTO');
    expect(gridNode!.figmaGridColumnGap).toBe(20);
    expect(gridNode!.figmaGridRowGap).toBe(20);
    expect(gridNode!.figmaGridMinWidth).toBe(300);
    expect(gridNode!.figmaGridLayoutGrow).toBe(1);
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
    
    // Grid display creates neutral wrapper, check child node for grid properties
    const gridNode = result.children?.[0];
    expect(gridNode).toBeDefined();
    expect(gridNode!.figmaLayoutMode).toBe('GRID');
    expect(gridNode!.figmaGridColumnGap).toBe(10); // gridColumnGap takes precedence
    expect(gridNode!.figmaGridRowGap).toBe(15);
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
    
    // Grid display creates neutral wrapper, check child node for grid properties
    const gridNode = result.children?.[0];
    expect(gridNode).toBeDefined();
    expect(gridNode!.figmaLayoutMode).toBe('GRID');
    expect(gridNode!.figmaGridMinWidth).toBeUndefined();
  });
});