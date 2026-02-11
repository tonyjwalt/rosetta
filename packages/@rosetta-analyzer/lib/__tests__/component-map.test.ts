import { describe, it, expect } from 'bun:test';
import { parseComponentMap, mergeStaticAndRuntime } from '../component-map';
import { parseRcOutput } from '../source-analyzer';

describe('parseComponentMap', () => {
  it('parses valid RC output into component map', () => {
    const rcOutput = {
      'src/Button.tsx': {
        exportNames: ['Button'],
        reactImports: ['React'],
        isComponent: true,
        isHook: false,
        jsxUsages: [],
        propTypes: ['variant', 'size']
      }
    };
    const map = parseComponentMap(rcOutput);
    expect(map['Button']).toBeDefined();
    expect(map['Button'].isComponent).toBe(true);
    expect(map['Button'].propTypes).toEqual(['variant', 'size']);
  });

  it('handles empty/invalid input', () => {
    expect(parseComponentMap({})).toEqual({});
    expect(parseComponentMap({ bad: null } as any)).toEqual({});
  });

  it('maps multiple exports', () => {
    const rcOutput = {
      'src/components.tsx': {
        exportNames: ['Foo', 'Bar'],
        reactImports: [],
        isComponent: true,
        isHook: false,
        jsxUsages: [],
        propTypes: []
      }
    };
    const map = parseComponentMap(rcOutput);
    expect(map['Foo']).toBeDefined();
    expect(map['Bar']).toBeDefined();
  });
});

describe('mergeStaticAndRuntime', () => {
  it('merges static info when available', () => {
    const staticMap = {
      'Button': {
        exportNames: ['Button'],
        reactImports: ['React'],
        isComponent: true,
        isHook: false,
        jsxUsages: [],
        propTypes: ['variant']
      }
    };
    const runtime = {
      displayName: 'fidget/Button',
      componentName: 'Button',
      packageName: 'fidget',
      props: { variant: 'primary' },
      state: {},
      isFidgetComponent: true,
      collapseSubtree: false
    };
    const merged = mergeStaticAndRuntime(staticMap, runtime);
    expect(merged.displayName).toBe('fidget/Button');
    expect((merged as any).staticInfo).toBeDefined();
    expect((merged as any).staticInfo.propTypes).toEqual(['variant']);
  });

  it('returns runtime data unchanged when no static match', () => {
    const runtime = {
      displayName: 'custom/Widget',
      componentName: 'Widget',
      packageName: 'custom',
      props: {},
      state: {},
      isFidgetComponent: false,
      collapseSubtree: false
    };
    const merged = mergeStaticAndRuntime({}, runtime);
    expect(merged).toEqual(runtime);
  });
});

describe('parseRcOutput', () => {
  it('parses valid JSON string', () => {
    const result = parseRcOutput(JSON.stringify({ 'file.tsx': { isComponent: true } }));
    expect(result['file.tsx']).toBeDefined();
  });

  it('returns empty object for invalid JSON', () => {
    expect(parseRcOutput('not json')).toEqual({});
  });
});