import { preprocessData } from '../src/preprocessor/index';
import type { NodeData } from '../src/types';

describe('Flex Margin Integration Tests', () => {
  describe('Flex container with margins', () => {
    it('should handle flex container with bottom margin correctly', () => {
      const input: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 1000,
        height: 100,
        display: 'flex',
        flexDirection: 'row',
        gap: 16,
        margin: {
          top: 0,
          right: 0,
          bottom: 48,
          left: 0
        },
        children: [
          {
            type: 'DIV',
            x: 0,
            y: 0,
            width: 500,
            height: 100,
            display: 'block',
            flexGrow: 1,
            text: 'Flex Item 1'
          },
          {
            type: 'DIV',
            x: 516,
            y: 0,
            width: 484,
            height: 100,
            display: 'block',
            flexGrow: 1,
            text: 'Flex Item 2'
          }
        ]
      };

      const result = preprocessData(input);
      
      // The issue: margin normalization wraps the flex container,
      // breaking the flex layout for its children
      console.log('Result structure:', JSON.stringify(result, null, 2));
      
      // What we expect:
      // - Flex container should be wrapped to receive the margin
      // - Wrapper should have the margin as padding
      // - Original flex container should maintain its flex properties
      // - Flex items should still have flexGrow
      
      // Flex display triggers neutral wrapper, so check the margin wrapper inside
      const marginWrapper = result.children?.[0];
      expect(marginWrapper?.type).toBe('SECTION_WRAPPER'); // Should be wrapped
      expect(marginWrapper?.display).toBe('block'); // Wrapper is block
      expect(marginWrapper?.padding?.bottom).toBe(48); // Margin converted to padding
      expect(marginWrapper?.children).toHaveLength(1); // One child (the flex container)
      
      const flexContainer = marginWrapper?.children?.[0];
      expect(flexContainer?.display).toBe('flex'); // Original flex container
      expect(flexContainer?.children).toHaveLength(2);
      expect(flexContainer?.children?.[0]?.flexGrow).toBe(1);
      expect(flexContainer?.children?.[1]?.flexGrow).toBe(1);
    });

    it('should preserve original sizing behavior when wrapping', () => {
      // Test 1: Node with widthCSS: 'auto' should continue auto-sizing
      const autoInput: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 200,
        height: 100,
        display: 'flex',
        widthCSS: 'auto',
        heightCSS: 'auto',
        margin: { top: 0, right: 0, bottom: 24, left: 0 },
        children: [
          {
            type: 'DIV',
            x: 0,
            y: 0,
            width: 100,
            height: 50,
            text: 'Content'
          }
        ]
      };

      const autoResult = preprocessData(autoInput);
      // Flex display triggers neutral wrapper, so check the margin wrapper inside
      const autoWrapper = autoResult.children?.[0];
      const autoFlex = autoWrapper?.children?.[0];
      
      expect(autoWrapper?.widthCSS).toBe('auto'); // Wrapper inherits auto
      expect(autoWrapper?.heightCSS).toBe('auto');
      expect(autoFlex?.widthCSS).toBe('auto'); // Flex container keeps auto
      expect(autoFlex?.heightCSS).toBe('auto');

      // Test 2: Node with widthCSS: '100%' should continue filling
      const fillInput: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 1000,
        height: 100,
        display: 'flex',
        widthCSS: '100%',
        heightCSS: '100%',
        margin: { top: 0, right: 0, bottom: 24, left: 0 },
        children: [
          {
            type: 'DIV',
            x: 0,
            y: 0,
            width: 500,
            height: 100,
            flexGrow: 1,
            text: 'Content'
          }
        ]
      };

      const fillResult = preprocessData(fillInput);
      // Flex display triggers neutral wrapper, so check the margin wrapper inside
      const fillWrapper = fillResult.children?.[0];
      const fillFlex = fillWrapper?.children?.[0];
      
      expect(fillWrapper?.widthCSS).toBe('100%'); // Wrapper inherits 100%
      expect(fillWrapper?.heightCSS).toBe('100%');
      expect(fillFlex?.widthCSS).toBe('100%'); // Flex container keeps 100%
      expect(fillFlex?.heightCSS).toBe('100%');
    });

    it('should handle nested flex containers with margins', () => {
      const input: NodeData = {
        type: 'DIV',
        x: 0,
        y: 0,
        width: 1000,
        height: 200,
        display: 'block',
        children: [
          {
            type: 'SECTION',
            x: 0,
            y: 0,
            width: 1000,
            height: 100,
            display: 'flex',
            flexDirection: 'row',
            gap: 16,
            margin: {
              top: 0,
              right: 0,
              bottom: 48,
              left: 0
            },
            children: [
              {
                type: 'DIV',
                x: 0,
                y: 0,
                width: 500,
                height: 100,
                display: 'block',
                flexGrow: 1,
                text: 'Item 1'
              }
            ]
          }
        ]
      };

      const result = preprocessData(input);
      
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
      expect(flexContainer).toBeTruthy();
      expect(flexContainer?.display).toBe('flex');
      expect(flexContainer?.children?.[0]?.flexGrow).toBe(1);
    });
  });

  describe('Step-by-step preprocessing analysis', () => {
    it('should trace each preprocessing step for flex margin case', () => {
      const input: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 1000,
        height: 100,
        display: 'flex',
        margin: { top: 0, right: 0, bottom: 48, left: 0 },
        children: [
          {
            type: 'DIV',
            x: 0,
            y: 0,
            width: 500,
            height: 100,
            flexGrow: 1,
            text: 'Item'
          }
        ]
      };

      // We'll manually run each step to see where the issue occurs
      console.log('Original:', JSON.stringify(input, null, 2));
      
      // This test will help us identify which preprocessing step breaks flex layout
      const result = preprocessData(input);
      console.log('Final result:', JSON.stringify(result, null, 2));
      
      // The test should help us understand the transformation
      expect(result).toBeDefined();
    });
  });
});