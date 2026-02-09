import { preprocessData } from '../src/preprocessor/index';
import type { NodeData } from '../src/types';

describe('Flex Width Debug', () => {
  it('should show flex container data after preprocessing', () => {
    const input: NodeData = {
      type: 'DIV',
      x: 0,
      y: 0,
      width: 1000,
      height: 100,
      display: 'flex',
      widthCSS: 'auto',
      margin: { top: 32, right: 0, bottom: 0, left: 0 },
      children: [
        {
          type: 'BUTTON',
          x: 0,
          y: 0,
          width: 124,
          height: 54,
          text: 'Button'
        }
      ]
    };

    const result = preprocessData(input);
    
    console.log('=== PREPROCESSED RESULT ===');
    console.log(JSON.stringify(result, null, 2));
    
    // Find the flex container in the result
    const findFlexContainer = (node: NodeData): NodeData | null => {
      if (node.display === 'flex') return node;
      if (node.children) {
        for (const child of node.children) {
          const found = findFlexContainer(child);
          if (found) return found;
        }
      }
      return null;
    };

    const flexContainer = findFlexContainer(result);
    
    console.log('=== FLEX CONTAINER DATA ===');
    console.log('display:', flexContainer?.display);
    console.log('widthCSS:', flexContainer?.widthCSS);
    console.log('parentDisplay:', flexContainer?.parentDisplay);
    
    expect(flexContainer).toBeTruthy();
    expect(flexContainer?.display).toBe('flex');
    
    // This should be undefined (auto) or explicitly 'auto'
    expect(flexContainer?.widthCSS === undefined || flexContainer?.widthCSS === 'auto').toBe(true);
  });
});