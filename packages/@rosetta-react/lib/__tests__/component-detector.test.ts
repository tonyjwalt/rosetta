import { describe, it, expect } from 'bun:test';
import { detectComponentBoundary, shouldCollapseSubtree, buildComponentTree } from '../component-detector';

describe('detectComponentBoundary', () => {
  it('returns null when no metadata', () => {
    const element = {};
    expect(detectComponentBoundary(element as Element, null)).toBe(null);
  });

  it('returns null when same as parent', () => {
    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: {
          type: function MyComponent() {},
          memoizedProps: {},
          memoizedState: null
        }
      }
    };
    mockElement['__reactFiber$abc123'].return.type.displayName = 'MyComponent';
    
    expect(detectComponentBoundary(mockElement as any, 'MyComponent')).toBe(null);
  });

  it('returns metadata when different from parent', () => {
    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: {
          type: function MyComponent() {},
          memoizedProps: {},
          memoizedState: null
        }
      }
    };
    mockElement['__reactFiber$abc123'].return.type.displayName = 'MyComponent';
    
    const result = detectComponentBoundary(mockElement as any, 'ParentComponent');
    expect(result?.displayName).toBe('MyComponent');
  });
});

describe('shouldCollapseSubtree', () => {
  const config = {
    mappings: [
      { pattern: 'Button', collapse: true, figmaNodeId: 'btn' },
      { pattern: 'Input.*', collapse: true, figmaNodeId: 'input' },
      { pattern: 'Card', collapse: false, figmaNodeId: 'card' }
    ],
    fallbackBehavior: 'render-layers' as const
  };

  it('exact match with collapse true', () => {
    expect(shouldCollapseSubtree('Button', config)).toBe(true);
  });

  it('regex match', () => {
    expect(shouldCollapseSubtree('InputField', config)).toBe(true);
  });

  it('no match returns false', () => {
    expect(shouldCollapseSubtree('Unknown', config)).toBe(false);
  });
});

describe('buildComponentTree', () => {
  it('builds tree with metadata', () => {
    const mockChild = {
      '__reactFiber$abc123': {
        type: 'div',
        return: {
          type: function ChildComponent() {},
          memoizedProps: {},
          memoizedState: null
        }
      },
      children: []
    };
    mockChild['__reactFiber$abc123'].return.type.displayName = 'ChildComponent';

    const mockParent = {
      '__reactFiber$def456': {
        type: 'div',
        return: {
          type: function ParentComponent() {},
          memoizedProps: {},
          memoizedState: null
        }
      },
      children: [mockChild]
    };
    mockParent['__reactFiber$def456'].return.type.displayName = 'ParentComponent';

    const tree = buildComponentTree(mockParent as any);
    expect(tree.metadata?.displayName).toBe('ParentComponent');
    expect(tree.children).toHaveLength(1);
    expect(tree.children[0].metadata?.displayName).toBe('ChildComponent');
  });
});