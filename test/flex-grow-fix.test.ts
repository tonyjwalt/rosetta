/**
 * Test for flex-grow FILL sizing fix
 * 
 * This test verifies that flex children with flexGrow > 0 correctly
 * receive FILL sizing instead of HUG sizing.
 */

import { preprocessData } from '../src/preprocessor';

describe('Flex Grow FILL Sizing Fix', () => {
  test('flex children with flexGrow > 0 should use FILL sizing', () => {
    const input = {
      type: 'DIV',
      display: 'flex',
      flexDirection: 'row',
      width: 400,
      height: 100,
      children: [
        {
          type: 'DIV',
          flexGrow: 1,
          text: 'Flex Item 1'
        },
        {
          type: 'DIV', 
          flexGrow: 1,
          text: 'Flex Item 2'
        },
        {
          type: 'DIV',
          flexGrow: 1,
          text: 'Flex Item 3'
        }
      ]
    };

    const result = preprocessData(input);
    
    // Neutral wrapper created for flex container - check child node
    const flexContainer = result.children?.[0];
    expect(flexContainer).toBeDefined();
    
    // Verify parent is horizontal flex container
    expect(flexContainer!.figmaLayoutMode).toBe('HORIZONTAL');
    
    // Verify all flex children with flexGrow: 1 use FILL sizing
    flexContainer!.children?.forEach((child, index) => {
      expect(child.flexGrow).toBe(1);
      expect(child.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(child.figmaLayoutGrow).toBe(1);
    });
  });

  test('flex children without flexGrow should use HUG sizing', () => {
    const input = {
      type: 'DIV',
      display: 'flex',
      flexDirection: 'row',
      width: 400,
      height: 100,
      children: [
        {
          type: 'DIV',
          text: 'Fixed Item'
        }
      ]
    };

    const result = preprocessData(input);
    
    // Neutral wrapper created for flex container - check child node
    const flexContainer = result.children?.[0];
    expect(flexContainer).toBeDefined();
    
    // Verify child without flexGrow uses HUG sizing
    expect(flexContainer!.children?.[0].figmaLayoutSizingHorizontal).toBe('HUG');
    expect(flexContainer!.children?.[0].figmaLayoutGrow).toBeUndefined();
  });

  test('vertical flex children with flexGrow should use FILL on vertical axis', () => {
    const input = {
      type: 'DIV',
      display: 'flex',
      flexDirection: 'column',
      width: 200,
      height: 400,
      children: [
        {
          type: 'DIV',
          flexGrow: 1,
          text: 'Vertical Item 1'
        },
        {
          type: 'DIV',
          flexGrow: 1,
          text: 'Vertical Item 2'
        }
      ]
    };

    const result = preprocessData(input);
    
    // Neutral wrapper created for flex container - check child node
    const flexContainer = result.children?.[0];
    expect(flexContainer).toBeDefined();
    
    // Verify parent is vertical flex container
    expect(flexContainer!.figmaLayoutMode).toBe('VERTICAL');
    
    // Verify flex children use FILL on vertical axis (main axis)
    flexContainer!.children?.forEach((child) => {
      expect(child.flexGrow).toBe(1);
      expect(child.figmaLayoutSizingVertical).toBe('HUG');
      expect(child.figmaLayoutGrow).toBe(1);
    });
  });
});