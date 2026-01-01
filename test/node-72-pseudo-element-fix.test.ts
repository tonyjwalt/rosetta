import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Node-72 Pseudo Element Fixes', () => {
  it('should preserve border radius for pseudo elements', () => {
    const input: NodeData = {
      nodeId: 'node-71',
      type: 'DIV',
      text: 'Notifications',
      overflow: 'visible',
      borderRadius: 6,
      backgroundColor: 'rgb(0, 122, 255)',
      pseudoElements: [
        {
          nodeId: 'node-72',
          type: 'PSEUDO_AFTER',
          content: '3',
          backgroundColor: 'rgb(255, 59, 48)',
          borderRadius: 10, // 50% of 20px for circular badge
          width: 20,
          height: 20,
          widthCSS: '20px',
          heightCSS: '20px',
          position: 'absolute',
          display: 'flex',
          top: -8,
          right: -8
        }
      ]
    };

    const result = preprocessData(input);
    
    // Pseudo element should be converted to child
    expect(result.children).toHaveLength(1);
    const pseudoChild = result.children![0];
    
    // Border radius should be preserved
    expect(pseudoChild.borderRadius).toBe(10);
    expect(pseudoChild.type).toBe('PSEUDO_AFTER');
    expect(pseudoChild.text).toBe('3');
  });

  it('should use FIXED sizing for explicit pixel dimensions', () => {
    const input: NodeData = {
      nodeId: 'node-72',
      type: 'PSEUDO_AFTER',
      content: '3',
      backgroundColor: 'rgb(255, 59, 48)',
      width: 20,
      height: 20,
      widthCSS: '20px',
      heightCSS: '20px',
      position: 'absolute',
      display: 'flex'
    };

    const result = preprocessData(input);
    
    // Should use FIXED sizing for explicit px dimensions
    expect(result.figmaLayoutSizingHorizontal).toBeUndefined(); // undefined = FIXED
    expect(result.figmaLayoutSizingVertical).toBeUndefined(); // undefined = FIXED
    expect(result.figmaCounterAxisSizingMode).toBe('FIXED');
    expect(result.figmaPrimaryAxisSizingMode).toBe('FIXED');
  });

  it('should inherit overflow behavior for positioned pseudo elements', () => {
    const input: NodeData = {
      nodeId: 'node-71',
      type: 'DIV',
      text: 'Notifications',
      overflow: 'visible',
      backgroundColor: 'rgb(0, 122, 255)',
      margin: { top: 10, right: 10, bottom: 10, left: 10 }, // Force wrapper creation
      pseudoElements: [
        {
          nodeId: 'node-72',
          type: 'PSEUDO_AFTER',
          content: '3',
          backgroundColor: 'rgb(255, 59, 48)',
          width: 20,
          height: 20,
          position: 'absolute',
          top: -8,
          right: -8
        }
      ]
    };

    const result = preprocessData(input);
    
    // Should create wrapper that doesn't clip content
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.clipsContent).toBe(false);
    
    // Child should have positioned pseudo element
    const child = result.children![0];
    expect(child.children).toHaveLength(1);
    expect(child.children![0].type).toBe('PSEUDO_AFTER');
    expect(child.children![0].isPositioned).toBe(true);
  });

  it('should handle complete Node-72 scenario', () => {
    const input: NodeData = {
      nodeId: 'node-71',
      type: 'DIV',
      text: 'Notifications',
      overflow: 'visible',
      borderRadius: 6,
      backgroundColor: 'rgb(0, 122, 255)',
      width: 120,
      height: 40,
      pseudoElements: [
        {
          nodeId: 'node-72',
          type: 'PSEUDO_AFTER',
          content: '3',
          backgroundColor: 'rgb(255, 59, 48)',
          borderRadius: 10,
          width: 20,
          height: 20,
          widthCSS: '20px',
          heightCSS: '20px',
          position: 'absolute',
          display: 'flex',
          top: -8,
          right: -8
        }
      ]
    };

    const result = preprocessData(input);
    
    // Should have pseudo element as child
    expect(result.children).toHaveLength(1);
    const badge = result.children![0];
    
    // Badge should maintain all properties
    expect(badge.nodeId).toBe('node-72');
    expect(badge.type).toBe('PSEUDO_AFTER');
    expect(badge.text).toBe('3');
    expect(badge.backgroundColor).toBe('rgb(255, 59, 48)');
    expect(badge.borderRadius).toBe(10);
    expect(badge.width).toBe(20);
    expect(badge.height).toBe(20);
    expect(badge.widthCSS).toBe('20px');
    expect(badge.heightCSS).toBe('20px');
    expect(badge.isPositioned).toBe(true);
    expect(badge.cssTop).toBe(-8);
    expect(badge.cssRight).toBe(-8);
    
    // Should use FIXED sizing for explicit dimensions
    expect(badge.figmaLayoutSizingHorizontal).toBeUndefined(); // FIXED
    expect(badge.figmaLayoutSizingVertical).toBeUndefined(); // FIXED
  });
});