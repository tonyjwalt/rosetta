import { describe, it, expect } from 'bun:test';
import { detectComponentBoundary, shouldCollapseSubtree, buildComponentTree } from '../component-detector';
import { namedComponent } from './test-helpers';
import type { ComponentMappingConfig } from '@rosetta/types';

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
          type: namedComponent('MyComponent'),
          memoizedProps: {},
          memoizedState: null
        }
      }
    };
    
    expect(detectComponentBoundary(mockElement as any, 'MyComponent')).toBe(null);
  });

  it('returns metadata when different from parent', () => {
    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: {
          type: namedComponent('MyComponent'),
          memoizedProps: {},
          memoizedState: null
        }
      }
    };
    
    const result = detectComponentBoundary(mockElement as any, 'ParentComponent');
    expect(result?.displayName).toBe('MyComponent');
  });
});

describe('shouldCollapseSubtree', () => {
  const config: ComponentMappingConfig = {
    version: '1.0.0',
    mappings: [
      { pattern: 'Button', collapse: true, figmaComponentKey: 'btn' },
      { pattern: 'Input.*', collapse: true, figmaComponentKey: 'input' },
      { pattern: 'Card', collapse: false, figmaComponentKey: 'card' }
    ],
    fallbackBehavior: 'render-layers'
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
          type: namedComponent('ChildComponent'),
          memoizedProps: {},
          memoizedState: null
        }
      },
      children: []
    };

    const mockParent = {
      '__reactFiber$def456': {
        type: 'div',
        return: {
          type: namedComponent('ParentComponent'),
          memoizedProps: {},
          memoizedState: null
        }
      },
      children: [mockChild]
    };

    const tree = buildComponentTree(mockParent as any);
    expect(tree.metadata?.displayName).toBe('ParentComponent');
    expect(tree.children).toHaveLength(1);
    expect(tree.children[0].metadata?.displayName).toBe('ChildComponent');
  });
});