import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('preprocessData', () => {
  test('generates layer names for text nodes', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Hello World',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Hello World');
  });

  test('generates layer names for flex containers', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      flexDirection: 'column',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    // Flex containers get neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].name).toBe('Column Container');
  });

  test('parses font fallback chain during preprocessing', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Hello World',
      fontFamily: 'Arial, sans-serif',
      fontWeight: '400',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.fontFallbackChain).toEqual(['Arial', 'Inter']);
  });

  test('normalizes relative positioning without offsets', () => {
    const input: NodeData = {
      type: 'DIV',
      position: 'relative',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('static');
  });

  test('preserves relative positioning with offsets', () => {
    const input: NodeData = {
      type: 'DIV',
      position: 'relative',
      top: 10,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('relative');
    expect(result.top).toBe(10);
  });

  test('converts overflow hidden to clipsContent', () => {
    const input: NodeData = {
      type: 'DIV',
      overflow: 'hidden',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.clipsContent).toBe(true);
    expect(result.overflow).toBeUndefined();
  });

  test('resolves flex vs float conflicts', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      float: 'left',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    // Flex containers get neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].display).toBe('flex');
    expect(result.children![0].float).toBeUndefined();
  });

  test('preserves inline-block display', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'inline-block',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.display).toBe('inline-block');
    expect(result.figmaLayoutMode).toBe('HORIZONTAL');
  });

  test('wraps nodes with margins in wrapper', () => {
    const input: NodeData = {
      type: 'DIV',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      margin: { top: 10, right: 5, bottom: 10, left: 5 }
    };

    const result = preprocessData(input);
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.padding).toEqual({ top: 10, right: 5, bottom: 10, left: 5 });
    expect(result.children).toHaveLength(1);
    // The child should be positioned at (0,0) relative to wrapper since wrapper handles positioning
    expect(result.children![0].x).toBe(0);
    expect(result.children![0].y).toBe(0);
  });

  test('processes margin collapse logic', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          width: 100,
          height: 40,
          margin: { top: 0, right: 0, bottom: 20, left: 0 }
        },
        {
          type: 'DIV',
          width: 100,
          height: 40,
          margin: { top: 15, right: 0, bottom: 0, left: 0 }
        }
      ]
    };

    const result = preprocessData(input);
    // First child gets wrapped (has 20px bottom margin after collapse)
    // Second child doesn't get wrapped (margin collapsed to 0)
    expect(result.children).toHaveLength(2);
    expect(result.children![0].type).toBe('DIV_WRAPPER');
    expect(result.children![1].type).toBe('DIV'); // No wrapper needed - margin collapsed to 0
    
    // After margin collapse: first keeps 20px bottom, second gets 0px top
    expect(result.children![0].padding!.bottom).toBe(20); // Larger margin preserved as wrapper padding
    expect(result.children![1].margin!.top).toBe(0); // Smaller margin collapsed to 0
  });

  test('removes invisible nodes safely', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent'
        },
        {
          type: 'DIV',
          width: 100,
          height: 50,
          backgroundColor: '#ff0000'
        }
      ]
    };

    const result = preprocessData(input);
    expect(result.children).toHaveLength(1);
    expect(result.children![0].backgroundColor).toBe('#ff0000');
  });

  test('preserves important nodes that might appear invisible', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        // Zero dimensions but has children - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          children: [
            {
              type: 'P',
              text: 'Important content',
              width: 100,
              height: 20
            }
          ]
        },
        // Zero dimensions but has text - should be preserved
        {
          type: 'SPAN',
          width: 0,
          height: 0,
          text: 'Important text',
          backgroundColor: 'transparent'
        },
        // Zero dimensions but has border - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: '#000000'
        },
        // Has dimensions but transparent - should be preserved
        {
          type: 'DIV',
          width: 50,
          height: 30,
          backgroundColor: 'transparent'
        },
        // Zero width but has height - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 20,
          backgroundColor: 'transparent'
        },
        // Truly invisible - should be removed
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent'
        }
      ]
    };

    const result = preprocessData(input);
    // Should preserve 5 nodes, remove 1 truly invisible node
    expect(result.children).toHaveLength(5);
    
    // Verify specific preserved nodes
    expect(result.children![0].text).toBe('Important content'); // Flattened child with text
    expect(result.children![1].text).toBe('Important text'); // Has text
    expect(result.children![2].borderWidth).toBe(1); // Has border
    expect(result.children![3].width).toBe(50); // Has dimensions
    expect(result.children![4].height).toBe(20); // Has height
  });

  test('preserves layout-impacting nodes even if invisible', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        // Flex container - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          display: 'flex'
        },
        // Absolutely positioned - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          position: 'absolute',
          top: 10,
          left: 20
        },
        // Has margins - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          margin: { top: 10, right: 0, bottom: 0, left: 0 }
        },
        // Has padding - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          padding: { top: 5, right: 0, bottom: 0, left: 0 }
        },
        // Has flex properties - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          flexGrow: 1
        },
        // Has z-index - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          zIndex: 5
        },
        // Has gap - should be preserved
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent',
          display: 'flex',
          gap: 10
        },
        // Truly invisible with no layout impact - should be removed
        {
          type: 'DIV',
          width: 0,
          height: 0,
          backgroundColor: 'transparent'
        }
      ]
    };

    const result = preprocessData(input);
    // Should preserve 7 layout-impacting nodes, remove 1 truly invisible node
    expect(result.children).toHaveLength(7);
    
    // Verify specific layout properties are preserved
    expect(result.children!.some(child => child.display === 'flex')).toBe(true);
    expect(result.children!.some(child => child.position === 'absolute')).toBe(true);
    expect(result.children!.some(child => child.flexGrow === 1)).toBe(true);
    expect(result.children!.some(child => child.zIndex === 5)).toBe(true);
  });

  test('flattens unnecessary nesting', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          children: [
            {
              type: 'P',
              text: 'Content',
              x: 5,
              y: 10,
              width: 90,
              height: 30
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // The wrapper DIV should be flattened, combining positions
    expect(result.children![0].type).toBe('P');
    expect(result.children![0].x).toBe(15); // 10 + 5
    expect(result.children![0].y).toBe(30); // 20 + 10
  });

  test('cleans up default values', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      opacity: 1,
      borderWidth: 0,
      letterSpacing: 0,
      textDecoration: 'none',
      zIndex: 0,
      position: 'static'
    };

    const result = preprocessData(input);
    expect(result.opacity).toBeUndefined();
    expect(result.borderWidth).toBeUndefined();
    expect(result.letterSpacing).toBeUndefined();
    expect(result.textDecoration).toBeUndefined();
    expect(result.zIndex).toBeUndefined();
  });

  test('preserves non-default values when cleaning', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      opacity: 0.5,
      borderWidth: 2,
      letterSpacing: 1.5,
      textDecoration: 'underline',
      zIndex: 10,
      position: 'relative',
      top: 5 // Add offset so relative position is preserved
    };

    const result = preprocessData(input);
    // Relative position with offset gets neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].opacity).toBe(0.5);
    expect(result.children![0].borderWidth).toBe(2);
    expect(result.children![0].letterSpacing).toBe(1.5);
    expect(result.children![0].textDecoration).toBe('underline');
    expect(result.children![0].zIndex).toBe(10);
    expect(result.children![0].position).toBe('relative');
    expect(result.children![0].top).toBe(5);
  });

  test('generates names for different node types', () => {
    const buttonInput: NodeData = {
      type: 'BUTTON',
      width: 100,
      height: 40
    };

    const wrapperInput: NodeData = {
      type: 'DIV_WRAPPER',
      width: 100,
      height: 50
    };

    const backgroundInput: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      backgroundColor: '#ff0000'
    };

    const borderInput: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      borderWidth: 2
    };

    expect(preprocessData(buttonInput).name).toBe('Button');
    expect(preprocessData(wrapperInput).name).toBe('Wrapper');
    expect(preprocessData(backgroundInput).name).toBe('Background');
    expect(preprocessData(borderInput).name).toBe('Border Box');
  });

  test('processes nested children recursively', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      width: 300,
      height: 200,
      children: [
        {
          type: 'DIV',
          position: 'relative',
          width: 150,
          height: 100,
          children: [
            {
              type: 'P',
              text: 'Nested text',
              overflow: 'hidden',
              width: 100,
              height: 50
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // Flex containers get neutral wrapper - check the child node
    expect(result.children).toHaveLength(1);
    expect(result.children![0].name).toBe('Row Container');
    expect(result.children![0].children![0].position).toBe('static');
    expect(result.children![0].children![0].children![0].name).toBe('Nested text');
    expect(result.children![0].children![0].children![0].clipsContent).toBe(true);
  });

  test('handles nodes without children in collapseMargins', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      margin: { top: 10, right: 0, bottom: 10, left: 0 }
    };

    const result = preprocessData(input);
    // Should still process the node even without children
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.padding).toEqual({ top: 10, right: 0, bottom: 10, left: 0 });
  });

  test('cleans up default flex values outside flex context', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 100,
      height: 50,
      flexGrow: 0,
      flexShrink: 1
    };

    const result = preprocessData(input);
    expect(result.flexGrow).toBeUndefined();
    expect(result.flexShrink).toBeUndefined();
  });

  test('handles empty text content in name generation', () => {
    const input: NodeData = {
      type: 'DIV',
      text: '   ', // Only whitespace
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Text'); // Falls back to 'Text' for empty trimmed content
  });

  test('converts CSS units to pixels', () => {
    const input: NodeData = {
      type: 'DIV',
      width: '10rem',
      height: '50vh',
      fontSize: '1.5rem', // Use rem instead of em to avoid circular reference
      margin: { top: '2rem', right: 0, bottom: 0, left: 0 }
    };

    const result = preprocessData(input);
    expect(result.width).toBe(160); // 10rem * 16px base font size
    expect(result.height).toBe(540); // 50vh * 1080px viewport height
    // Margin gets wrapped, so check the wrapper's padding and child
    expect(result.type).toBe('DIV_WRAPPER');
    expect(result.padding!.top).toBe(32); // 2rem * 16px base font size
    expect(result.children![0].fontSize).toBe(24); // 1.5rem * 16px base font size
  });

  test('converts percentage values relative to parent context', () => {
    const input: NodeData = {
      type: 'DIV',
      width: 400,
      height: 200,
      children: [
        {
          type: 'DIV',
          width: '50%', // 50% of parent width (400px) = 200px
          height: '25%', // 25% of parent height (200px) = 50px
          fontSize: 16
        }
      ]
    };

    const result = preprocessData(input);
    expect(result.width).toBe(400);
    expect(result.height).toBe(200);
    expect(result.children![0].width).toBe(200); // 50% * 400px parent width
    expect(result.children![0].height).toBe(50); // 25% * 200px parent height
  });

  test('converts root percentage values relative to viewport', () => {
    const input: NodeData = {
      type: 'DIV',
      width: '50%', // 50% of viewport width (1920px) = 960px
      height: '25%', // 25% of viewport width (fallback) = 480px
      fontSize: 16
    };

    const result = preprocessData(input);
    expect(result.width).toBe(960); // 50% * 1920px viewport width
    expect(result.height).toBe(480); // 25% * 1920px viewport width (fallback)
  });

  test('converts various CSS units', () => {
    const input: NodeData = {
      type: 'DIV',
      width: '2em',
      height: '10pt',
      borderRadius: '1pc',
      borderWidth: '0.5in',
      letterSpacing: '2mm',
      fontSize: 20
    };

    const result = preprocessData(input);
    expect(result.width).toBe(40); // 2em * 20px fontSize
    expect(result.height).toBeCloseTo(13.33, 1); // 10pt * (96/72)
    expect(result.borderRadius).toBe(16); // 1pc = 16px
    expect(result.borderWidth).toBe(48); // 0.5in * 96 = 48
    expect(result.letterSpacing).toBeCloseTo(7.56, 1); // 2mm * (96/25.4)
  });

  test('handles text truncation in name generation', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'This is a very long text that should be truncated because it exceeds twenty characters',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('This is a very long ...');
  });

  test('handles nodes with existing names', () => {
    const input: NodeData = {
      type: 'DIV',
      name: 'Custom Name',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Custom Name'); // Should preserve existing name
  });
});
  test('generates names for grid elements', () => {
    const gridContainerInput: NodeData = {
      type: 'DIV',
      display: 'grid',
      width: 300,
      height: 200
    };

    const gridItemInput: NodeData = {
      type: 'DIV',
      gridColumn: '1 / 3',
      width: 100,
      height: 50
    };

    // Grid containers get neutral wrapper - check the child node
    const gridResult = preprocessData(gridContainerInput);
    expect(gridResult.children).toHaveLength(1);
    expect(gridResult.children![0].name).toBe('Grid Container');
    
    // Grid items don't trigger neutral wrapper
    const itemResult = preprocessData(gridItemInput);
    expect(itemResult.name).toBe('Grid Item');
    expect(itemResult.isGridItem).toBe(true);
  });
  test('handles parent-child bottom margin collapse', () => {
    const input: NodeData = {
      type: 'SECTION',
      width: 200,
      height: 100,
      margin: { top: 0, right: 0, bottom: 48, left: 0 },
      children: [
        {
          type: 'P',
          width: 100,
          height: 40,
          margin: { top: 0, right: 0, bottom: 16, left: 0 }
        }
      ]
    };

    const result = preprocessData(input);
    // Parent wins with 48px, gets wrapper
    expect(result.type).toBe('SECTION_WRAPPER');
    expect(result.padding!.bottom).toBe(48);
    // Child loses, margin collapsed to 0, no wrapper needed
    expect(result.children![0].type).toBe('P');
    expect(result.children![0].margin?.bottom).toBe(0);
  });

  test('handles parent-child top margin collapse', () => {
    const input: NodeData = {
      type: 'SECTION',
      width: 200,
      height: 100,
      margin: { top: 24, right: 0, bottom: 0, left: 0 },
      children: [
        {
          type: 'P',
          width: 100,
          height: 40,
          margin: { top: 32, right: 0, bottom: 0, left: 0 }
        }
      ]
    };

    const result = preprocessData(input);
    // Child wins with 32px, gets wrapper
    expect(result.children![0].type).toBe('P_WRAPPER');
    expect(result.children![0].padding!.top).toBe(32);
    // Parent loses, margin collapsed to 0, no wrapper needed
    expect(result.type).toBe('SECTION');
    expect(result.margin?.top).toBe(0);
  });

  test('prevents margin collapse when parent has padding', () => {
    const input: NodeData = {
      type: 'SECTION',
      width: 200,
      height: 100,
      padding: { top: 8, right: 0, bottom: 8, left: 0 },
      margin: { top: 0, right: 0, bottom: 48, left: 0 },
      children: [
        {
          type: 'P',
          width: 100,
          height: 40,
          margin: { top: 0, right: 0, bottom: 16, left: 0 }
        }
      ]
    };

    const result = preprocessData(input);
    // Both should keep their margins (no collapse due to padding)
    expect(result.type).toBe('SECTION_WRAPPER');
    expect(result.padding!.bottom).toBe(48);
    expect(result.children![0].children![0].type).toBe('P_WRAPPER');
    expect(result.children![0].children![0].padding!.bottom).toBe(16);
  });

  test('sets up FILL sizing for post-processing constraint resolution', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'block', // Parent block container
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          display: 'flex',
          flexDirection: 'column',
          width: 100,
          height: 50,
          children: [
            {
              type: 'P',
              text: 'Content',
              width: 80,
              height: 20,
              heightCSS: '100%' // This should create FILL sizing
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // The flex container should be set up correctly
    const flexContainer = result.children![0];
    expect(flexContainer.display).toBe('flex');
    expect(flexContainer.figmaLayoutMode).toBe('VERTICAL');
    expect(flexContainer.figmaPrimaryAxisSizingMode).toBe('AUTO'); // Parent hugs content
    
    // The P tag child should have FILL sizing set up for post-processing
    const textChild = flexContainer.children![0];
    expect(textChild.figmaLayoutSizingVertical).toBe('FILL'); // Will be resolved by SizingConstraintsCommand
  });

  test('respects clipsContent when deciding FILL to HUG conversion', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'block',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          display: 'flex',
          flexDirection: 'column',
          width: 100,
          height: 50,
          children: [
            {
              type: 'P',
              text: 'Content',
              clipsContent: true,
              width: 80,
              height: 20,
              heightCSS: '100%' // This should create FILL sizing
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // The P tag should keep FILL because clipsContent is intentional
    const flexContainer = result.children![0];
    const textChild = flexContainer.children![0];
    expect(textChild.figmaLayoutSizingVertical).toBe('FILL'); // Should remain FILL
  });

  test('respects flexWrap when deciding FILL to HUG conversion', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'block',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          width: 100,
          height: 50,
          children: [
            {
              type: 'P',
              text: 'Content',
              width: 80,
              height: 20,
              widthCSS: '100%' // This should create FILL sizing
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // The P tag should keep FILL because content can wrap
    const flexContainer = result.children![0];
    const textChild = flexContainer.children![0];
    expect(textChild.figmaLayoutSizingHorizontal).toBe('FILL'); // Should remain FILL
  });

  test('sets up flex-grow properties for post-processing constraint resolution', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'block',
      width: 200,
      height: 100,
      children: [
        {
          type: 'DIV',
          display: 'flex',
          flexDirection: 'column',
          width: 100,
          height: 50,
          children: [
            {
              type: 'P',
              text: 'Content',
              width: 80,
              height: 20,
              flexGrow: 1,
              figmaLayoutGrow: 1,
              figmaLayoutAlign: 'STRETCH'
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    // The flex container should be set up correctly
    const flexContainer = result.children![0];
    const textChild = flexContainer.children![0];
    // Properties should be preserved for post-processing by SizingConstraintsCommand
    expect(textChild.figmaLayoutGrow).toBe(1); // Will be resolved by SizingConstraintsCommand
    expect(textChild.figmaLayoutAlign).toBe('STRETCH'); // Will be resolved by SizingConstraintsCommand
  });

  describe('display:none pruning', () => {
    test('prunes single element with display:none', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            display: 'none',
            width: 100,
            height: 50,
            text: 'Hidden content'
          },
          {
            type: 'P',
            width: 100,
            height: 30,
            text: 'Visible content'
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(1);
      expect(result.children![0].text).toBe('Visible content');
    });

    test('prunes element with display:none and all its children', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            display: 'none',
            width: 100,
            height: 50,
            children: [
              {
                type: 'P',
                text: 'Hidden child',
                width: 80,
                height: 20
              },
              {
                type: 'SPAN',
                text: 'Another hidden child',
                width: 60,
                height: 15
              }
            ]
          },
          {
            type: 'P',
            width: 100,
            height: 30,
            text: 'Visible content'
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(1);
      expect(result.children![0].text).toBe('Visible content');
    });

    test('handles nested display:none elements', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            width: 100,
            height: 50,
            children: [
              {
                type: 'P',
                display: 'none',
                text: 'Nested hidden',
                width: 80,
                height: 20
              },
              {
                type: 'SPAN',
                text: 'Nested visible',
                width: 60,
                height: 15
              }
            ]
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(1);
      // The SPAN child should be flattened up due to optimization
      expect(result.children![0].text).toBe('Nested visible');
    });

    test('handles root element with display:none', () => {
      const input: NodeData = {
        type: 'DIV',
        display: 'none',
        width: 200,
        height: 100,
        text: 'Hidden root'
      };

      const result = preprocessData(input);
      // Root element should be pruned, but we need to return something
      // This is an edge case - the function should handle it gracefully
      expect(result).toBeDefined();
    });

    test('preserves elements without display:none', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            display: 'block',
            width: 100,
            height: 50,
            text: 'Block content'
          },
          {
            type: 'P',
            display: 'flex',
            width: 100,
            height: 30,
            text: 'Flex content'
          },
          {
            type: 'SPAN',
            // No display property
            width: 80,
            height: 20,
            text: 'Default content'
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(3);
      expect(result.children![0].text).toBe('Block content');
      expect(result.children![1].text).toBe('Flex content');
      expect(result.children![2].text).toBe('Default content');
    });

    test('handles mixed siblings with some display:none', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'P',
            text: 'First visible',
            width: 100,
            height: 20
          },
          {
            type: 'DIV',
            display: 'none',
            width: 100,
            height: 30,
            text: 'Hidden middle'
          },
          {
            type: 'SPAN',
            text: 'Last visible',
            width: 80,
            height: 15
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(2);
      expect(result.children![0].text).toBe('First visible');
      expect(result.children![1].text).toBe('Last visible');
    });

    test('handles empty children array after pruning', () => {
      const input: NodeData = {
        type: 'DIV',
        width: 200,
        height: 100,
        children: [
          {
            type: 'DIV',
            display: 'none',
            width: 100,
            height: 50,
            text: 'Only child is hidden'
          }
        ]
      };

      const result = preprocessData(input);
      expect(result.children).toHaveLength(0);
    });
  });

  describe('neutral root container', () => {
    test('adds wrapper for flex container root', () => {
      const input: NodeData = {
        type: 'DIV',
        display: 'flex',
        width: 200,
        height: 100,
        text: 'Flex content'
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.display).toBe('block');
      expect(result.children).toHaveLength(1);
      expect(result.children![0].display).toBe('flex');
      expect(result.children![0].text).toBe('Flex content');
    });

    test('adds wrapper for grid container root', () => {
      const input: NodeData = {
        type: 'DIV',
        display: 'grid',
        width: 200,
        height: 100
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.display).toBe('block');
      expect(result.children).toHaveLength(1);
      expect(result.children![0].display).toBe('grid');
    });

    test('adds wrapper for absolutely positioned root', () => {
      const input: NodeData = {
        type: 'DIV',
        position: 'absolute',
        top: 10,
        left: 20,
        width: 100,
        height: 50
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.position).toBe('relative');
      expect(result.children).toHaveLength(1);
      expect(result.children![0].position).toBe('absolute');
      expect(result.children![0].top).toBe(10);
      expect(result.children![0].left).toBe(20);
    });

    test('adds wrapper for root with transform', () => {
      const input: NodeData = {
        type: 'DIV',
        transform: 'rotate(45deg)',
        width: 100,
        height: 50
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.transform).toBeUndefined();
      expect(result.children).toHaveLength(1);
      expect(result.children![0].transform).toBe('rotate(45deg)');
    });

    test('adds wrapper for root with z-index', () => {
      const input: NodeData = {
        type: 'DIV',
        zIndex: 10,
        width: 100,
        height: 50
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.zIndex).toBeUndefined();
      expect(result.children).toHaveLength(1);
      expect(result.children![0].zIndex).toBe(10);
    });

    test('does NOT add wrapper for simple block root', () => {
      const input: NodeData = {
        type: 'DIV',
        display: 'block',
        width: 100,
        height: 50,
        text: 'Simple content'
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.display).toBe('block');
      expect(result.text).toBe('Simple content');
      expect(result.children).toBeUndefined();
    });

    test('does NOT add wrapper for text node', () => {
      const input: NodeData = {
        type: 'P',
        text: 'Just text',
        width: 100,
        height: 20
      };

      const result = preprocessData(input);
      expect(result.type).toBe('P');
      expect(result.text).toBe('Just text');
      expect(result.children).toBeUndefined();
    });

    test('preserves wrapper dimensions and positioning', () => {
      const input: NodeData = {
        type: 'DIV',
        display: 'flex',
        x: 50,
        y: 30,
        width: 200,
        height: 100
      };

      const result = preprocessData(input);
      expect(result.x).toBe(50);
      expect(result.y).toBe(30);
      expect(result.width).toBe(200);
      expect(result.height).toBe(100);
      expect(result.children![0].x).toBe(0);
      expect(result.children![0].y).toBe(0);
    });

    test('handles overflow property in wrapper decision', () => {
      const input: NodeData = {
        type: 'DIV',
        overflow: 'hidden',
        width: 100,
        height: 50
      };

      const result = preprocessData(input);
      expect(result.type).toBe('DIV');
      expect(result.overflow).toBeUndefined();
      expect(result.clipsContent).toBe(true);
      expect(result.children).toHaveLength(1);
      expect(result.children![0].clipsContent).toBe(true);
    });
  });