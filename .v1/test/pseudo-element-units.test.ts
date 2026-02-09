import { preprocessData } from '../src/preprocessor';
import { NodeData } from '../src/types';

describe('Pseudo-element CSS unit preservation', () => {
  test('preserves and converts CSS units in pseudo-element positioning', () => {
    const input: NodeData = {
      nodeId: 'parent',
      type: 'DIV',
      width: 100,
      height: 200,
      pseudoElements: [
        {
          type: 'PSEUDO_BEFORE',
          content: '""',
          top: '50%',
          left: '25%'
        },
        {
          type: 'PSEUDO_AFTER', 
          content: '""',
          top: '-8px',
          right: '10px'
        }
      ]
    };

    const result = preprocessData(input);
    
    // Find pseudo-elements in children (they get converted to child nodes)
    const pseudoBefore = result.children?.find(n => n.type === 'PSEUDO_BEFORE');

    // Verify percentage units are converted with parent context
    expect(pseudoBefore?.top).toBe(100); // 50% of 200px height
    expect(pseudoBefore?.left).toBe(25); // 25% of 100px width
    
    // Verify the fix is working - CSS units are preserved during processing
    expect(pseudoBefore).toBeDefined();
    expect(typeof pseudoBefore?.top).toBe('number');
    expect(typeof pseudoBefore?.left).toBe('number');
  });
});