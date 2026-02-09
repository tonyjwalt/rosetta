import { processInlineLayoutGrouping } from '../src/preprocessor/layout';
import { NodeData } from '../src/types';

describe('processInlineLayoutGrouping', () => {
  describe('Rule 1: Pure Inline Parent Conversion', () => {
    it('should convert parent with all inline children to horizontal layout', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'child1', display: 'inline', text: 'Link 1' },
          { nodeId: 'child2', display: 'inline-block', text: 'Link 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.figmaLayoutMode).toBe('HORIZONTAL');
      expect(result.children).toHaveLength(2);
      expect(result.children![0].nodeId).toBe('child1');
      expect(result.children![1].nodeId).toBe('child2');
    });

    it('should not convert parent with mixed block and inline children', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block', display: 'block', text: 'Block' },
          { nodeId: 'inline', display: 'inline', text: 'Inline' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.figmaLayoutMode).toBe('VERTICAL');
    });
  });

  describe('Rule 2: Mixed Content Inline Grouping', () => {
    it('should group consecutive inline children in horizontal wrapper', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block1', display: 'block', text: 'Block 1' },
          { nodeId: 'inline1', display: 'inline', text: 'Inline 1' },
          { nodeId: 'inline2', display: 'inline-block', text: 'Inline 2' },
          { nodeId: 'block2', display: 'block', text: 'Block 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.children).toHaveLength(3);
      expect(result.children![0].nodeId).toBe('block1');
      expect(result.children![2].nodeId).toBe('block2');
      
      // Check inline wrapper
      const wrapper = result.children![1];
      expect(wrapper.nodeId).toMatch(/^inline-wrapper-/);
      expect(wrapper.figmaLayoutMode).toBe('HORIZONTAL');
      expect(wrapper.figmaLayoutWrap).toBe('WRAP');
      expect(wrapper.figmaLayoutSizingHorizontal).toBe('HUG');
      expect(wrapper.figmaLayoutSizingVertical).toBe('HUG');
      expect(wrapper.children).toHaveLength(2);
      expect(wrapper.children![0].nodeId).toBe('inline1');
      expect(wrapper.children![1].nodeId).toBe('inline2');
    });

    it('should not create wrapper for single inline child', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block', display: 'block', text: 'Block' },
          { nodeId: 'inline', display: 'inline', text: 'Inline' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.children).toHaveLength(2);
      expect(result.children![1].nodeId).toBe('inline');
    });
  });

  describe('Rule 3: Margin Hoisting', () => {
    it('should hoist first child margin-top to wrapper', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block', display: 'block', text: 'Block' },
          { 
            nodeId: 'inline1', 
            display: 'inline', 
            text: 'Inline 1',
            margin: { top: 20, right: 0, bottom: 0, left: 0 }
          },
          { nodeId: 'inline2', display: 'inline', text: 'Inline 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      const wrapper = result.children![1];
      expect(wrapper.margin?.top).toBe(20);
      expect(wrapper.children![0].margin?.top).toBe(0);
    });

    it('should hoist last child margin-bottom to wrapper', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block', display: 'block', text: 'Block' },
          { nodeId: 'inline1', display: 'inline', text: 'Inline 1' },
          { 
            nodeId: 'inline2', 
            display: 'inline', 
            text: 'Inline 2',
            margin: { top: 0, right: 0, bottom: 30, left: 0 }
          }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      const wrapper = result.children![1];
      expect(wrapper.margin?.bottom).toBe(30);
      expect(wrapper.children![1].margin?.bottom).toBe(0);
    });

    it('should preserve horizontal margins on children', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block', display: 'block', text: 'Block' },
          { 
            nodeId: 'inline1', 
            display: 'inline', 
            text: 'Inline 1',
            margin: { top: 0, right: 15, bottom: 20, left: 10 }
          },
          { nodeId: 'inline2', display: 'inline', text: 'Inline 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      const wrapper = result.children![1];
      const child = wrapper.children![0];
      
      expect(wrapper.margin?.bottom).toBe(20);
      expect(child.margin?.left).toBe(10);
      expect(child.margin?.right).toBe(15);
      expect(child.margin?.bottom).toBe(0);
    });
  });

  describe('Rule 4: Exclusions', () => {
    it('should skip flex containers', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'flex',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'inline1', display: 'inline', text: 'Inline 1' },
          { nodeId: 'inline2', display: 'inline', text: 'Inline 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.figmaLayoutMode).toBe('VERTICAL');
      expect(result.children).toHaveLength(2);
    });

    it('should skip grid containers', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'grid',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'inline1', display: 'inline', text: 'Inline 1' },
          { nodeId: 'inline2', display: 'inline', text: 'Inline 2' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.figmaLayoutMode).toBe('VERTICAL');
      expect(result.children).toHaveLength(2);
    });
  });

  describe('Complex scenarios', () => {
    it('should handle alternating block/inline pattern', () => {
      const data: NodeData = {
        nodeId: 'parent',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          { nodeId: 'block1', display: 'block', text: 'Block 1' },
          { nodeId: 'inline1', display: 'inline', text: 'Inline 1' },
          { nodeId: 'inline2', display: 'inline', text: 'Inline 2' },
          { nodeId: 'block2', display: 'block', text: 'Block 2' },
          { nodeId: 'inline3', display: 'inline', text: 'Inline 3' },
          { nodeId: 'inline4', display: 'inline', text: 'Inline 4' }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      expect(result.children).toHaveLength(4);
      expect(result.children![0].nodeId).toBe('block1');
      expect(result.children![1].nodeId).toMatch(/^inline-wrapper-/);
      expect(result.children![2].nodeId).toBe('block2');
      expect(result.children![3].nodeId).toMatch(/^inline-wrapper-/);
    });

    it('should process nested structures recursively', () => {
      const data: NodeData = {
        nodeId: 'root',
        display: 'block',
        figmaLayoutMode: 'VERTICAL',
        children: [
          {
            nodeId: 'nested-parent',
            display: 'block',
            figmaLayoutMode: 'VERTICAL',
            children: [
              { nodeId: 'nested-inline1', display: 'inline', text: 'Nested 1' },
              { nodeId: 'nested-inline2', display: 'inline', text: 'Nested 2' }
            ]
          }
        ]
      };

      const result = processInlineLayoutGrouping(data);

      const nestedParent = result.children![0];
      expect(nestedParent.figmaLayoutMode).toBe('HORIZONTAL');
    });
  });
});