import { preprocessData } from '../src/preprocessor';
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
      
      expect(result.type).toBe('SECTION_WRAPPER'); // Should be wrapped
      expect(result.display).toBe('block'); // Wrapper is block
      expect(result.padding?.bottom).toBe(48); // Margin converted to padding
      expect(result.children).toHaveLength(1); // One child (the flex container)
      
      const flexContainer = result.children?.[0];
      expect(flexContainer?.display).toBe('flex'); // Original flex container
      expect(flexContainer?.children).toHaveLength(2);
      expect(flexContainer?.children?.[0]?.flexGrow).toBe(1);
      expect(flexContainer?.children?.[1]?.flexGrow).toBe(1);
    });

    it('should preserve original sizing behavior when wrapping', () => {
      // Test 1: Node with widthCSS: 'hug' should continue hugging
      const huggingInput: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 200,
        height: 100,
        display: 'flex',
        widthCSS: 'hug',
        heightCSS: 'hug',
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

      const huggingResult = preprocessData(huggingInput);
      const huggingWrapper = huggingResult;
      const huggingFlex = huggingWrapper.children?.[0];
      
      expect(huggingWrapper.widthCSS).toBe('hug'); // Wrapper inherits hug
      expect(huggingWrapper.heightCSS).toBe('hug');
      expect(huggingFlex?.widthCSS).toBe('hug'); // Flex container keeps hug
      expect(huggingFlex?.heightCSS).toBe('hug');

      // Test 2: Node with widthCSS: 'fill' should continue filling
      const fillingInput: NodeData = {
        type: 'SECTION',
        x: 0,
        y: 0,
        width: 1000,
        height: 100,
        display: 'flex',
        widthCSS: 'fill',
        heightCSS: 'fill',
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

      const fillingResult = preprocessData(fillingInput);
      const fillingWrapper = fillingResult;
      const fillingFlex = fillingWrapper.children?.[0];
      
      expect(fillingWrapper.widthCSS).toBe('fill'); // Wrapper inherits fill
      expect(fillingWrapper.heightCSS).toBe('fill');
      expect(fillingFlex?.widthCSS).toBe('fill'); // Flex container keeps fill
      expect(fillingFlex?.heightCSS).toBe('fill');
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