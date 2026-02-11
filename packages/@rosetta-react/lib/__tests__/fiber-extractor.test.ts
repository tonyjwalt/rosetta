import { describe, it, expect } from 'bun:test';
import { getDisplayName, serializeProps, serializeState, extractReactMetadata } from '../fiber-extractor';

describe('getDisplayName', () => {
  it('returns displayName when present', () => {
    const type = { displayName: 'MyComponent' };
    expect(getDisplayName(type)).toBe('MyComponent');
  });

  it('returns name when displayName missing', () => {
    const type = { name: 'MyComponent' };
    expect(getDisplayName(type)).toBe('MyComponent');
  });

  it('handles ForwardRef with render', () => {
    const type = { render: { displayName: 'ForwardedComponent' } };
    expect(getDisplayName(type)).toBe('ForwardedComponent');
  });

  it('handles Memo with type', () => {
    const type = { type: { name: 'MemoComponent' } };
    expect(getDisplayName(type)).toBe('MemoComponent');
  });

  it('returns null for missing type', () => {
    expect(getDisplayName(null)).toBe(null);
    expect(getDisplayName({})).toBe(null);
  });
});

describe('serializeProps', () => {
  it('skips children prop', () => {
    const props = { variant: 'primary', children: 'content' };
    expect(serializeProps(props)).toEqual({ variant: 'primary' });
  });

  it('handles primitives', () => {
    const props = { str: 'test', num: 42, bool: true };
    expect(serializeProps(props)).toEqual({ str: 'test', num: 42, bool: true });
  });

  it('converts functions to string', () => {
    const props = { onClick: function handleClick() {} };
    expect(serializeProps(props)).toEqual({ onClick: '[Function: handleClick]' });
  });

  it('handles circular references', () => {
    const obj: any = { name: 'test' };
    obj.self = obj;
    const props = { circular: obj };
    const result = serializeProps(props);
    expect(result.circular).toEqual({ name: 'test', self: '[Circular]' });
  });

  it('handles null and undefined', () => {
    const props = { nullVal: null, undefinedVal: undefined };
    expect(serializeProps(props)).toEqual({ nullVal: null, undefinedVal: undefined });
  });
});

describe('serializeState', () => {
  it('walks hook linked list', () => {
    const state = {
      memoizedState: 'value1',
      queue: {},
      next: {
        memoizedState: 'value2',
        queue: {},
        next: null
      }
    };
    expect(serializeState(state)).toEqual({
      state_0: 'value1',
      state_1: 'value2'
    });
  });

  it('handles null state', () => {
    expect(serializeState(null)).toEqual({});
  });
});

describe('extractReactMetadata', () => {
  it('returns null when no fiber key', () => {
    const element = {};
    expect(extractReactMetadata(element as Element)).toBe(null);
  });

  it('returns metadata when fiber found', () => {
    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: {
          type: function MyComponent() {},
          memoizedProps: { variant: 'primary' },
          memoizedState: null
        }
      }
    };
    mockElement['__reactFiber$abc123'].return.type.displayName = 'fidget/Button';
    
    const result = extractReactMetadata(mockElement as any);
    expect(result).toEqual({
      displayName: 'fidget/Button',
      componentName: 'Button',
      packageName: 'fidget',
      props: { variant: 'primary' },
      state: {},
      isFidgetComponent: true,
      collapseSubtree: false
    });
  });

  it('prefers fidget component over MUI wrapper in chain', () => {
    // Simulates: <button> → ButtonBase → MuiButton → fidget/Button
    const fidgetType = { displayName: 'fidget/components/button/v2/button' };
    const muiType = { displayName: 'MuiButton' };
    const baseType = { displayName: 'ButtonBase' };

    const fidgetFiber = {
      type: fidgetType,
      memoizedProps: { variant: 'primary' },
      memoizedState: null,
      return: null
    };
    const muiFiber = {
      type: muiType,
      memoizedProps: {},
      memoizedState: null,
      return: fidgetFiber
    };
    const baseFiber = {
      type: baseType,
      memoizedProps: {},
      memoizedState: null,
      return: muiFiber
    };

    const mockElement = {
      '__reactFiber$abc123': {
        type: 'button',
        return: baseFiber
      }
    };

    const result = extractReactMetadata(mockElement as any);
    expect(result!.displayName).toBe('fidget/components/button/v2/button');
    expect(result!.isFidgetComponent).toBe(true);
    expect(result!.props).toEqual({ variant: 'primary' });
  });

  it('prefers packaged name over bare name when no fidget', () => {
    const packagedFiber = {
      type: { displayName: 'mylib/Widget' },
      memoizedProps: { size: 'lg' },
      memoizedState: null,
      return: null
    };
    const bareFiber = {
      type: { displayName: 'Wrapper' },
      memoizedProps: {},
      memoizedState: null,
      return: packagedFiber
    };

    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: bareFiber
      }
    };

    const result = extractReactMetadata(mockElement as any);
    expect(result!.displayName).toBe('mylib/Widget');
  });

  it('stops walking at next DOM element boundary', () => {
    const outerComponent = {
      type: { displayName: 'fidget/Outer' },
      memoizedProps: {},
      memoizedState: null,
      return: null
    };
    const hostBoundary = {
      type: 'span', // host fiber — walk should stop here
      return: outerComponent
    };
    const innerComponent = {
      type: { displayName: 'InnerComponent' },
      memoizedProps: {},
      memoizedState: null,
      return: hostBoundary
    };

    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: innerComponent
      }
    };

    const result = extractReactMetadata(mockElement as any);
    expect(result!.displayName).toBe('InnerComponent');
    expect(result!.isFidgetComponent).toBe(false);
  });

  it('falls back to nearest component when no fidget or packaged name', () => {
    const outerFiber = {
      type: { displayName: 'OuterWrapper' },
      memoizedProps: {},
      memoizedState: null,
      return: null
    };
    const innerFiber = {
      type: { displayName: 'InnerWrapper' },
      memoizedProps: { active: true },
      memoizedState: null,
      return: outerFiber
    };

    const mockElement = {
      '__reactFiber$abc123': {
        type: 'div',
        return: innerFiber
      }
    };

    const result = extractReactMetadata(mockElement as any);
    expect(result!.displayName).toBe('InnerWrapper');
  });
});