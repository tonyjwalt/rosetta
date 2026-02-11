import { describe, it, expect, beforeEach } from 'bun:test';
import { ComponentRegistry } from '../component-resolver';

describe('ComponentRegistry', () => {
  let registry: ComponentRegistry;

  beforeEach(() => {
    registry = new ComponentRegistry();
  });

  it('loads config', () => {
    registry.load({
      version: '1.0',
      mappings: [{ pattern: 'Button', collapse: true, figmaComponentKey: 'btn' }],
      fallbackBehavior: 'skip'
    });
    expect(registry.getMappings().length).toBe(1);
    expect(registry.getFallbackBehavior()).toBe('skip');
  });

  it('resolves exact match', () => {
    registry.load({
      version: '1.0',
      mappings: [{ pattern: 'Button', collapse: true, figmaComponentKey: 'btn' }],
      fallbackBehavior: 'render-layers'
    });
    const result = registry.resolve('Button');
    expect(result?.pattern).toBe('Button');
    expect(result?.figmaComponentKey).toBe('btn');
  });

  it('resolves regex match', () => {
    registry.load({
      version: '1.0',
      mappings: [{ pattern: 'Input.*', collapse: false, figmaComponentKey: 'input' }],
      fallbackBehavior: 'render-layers'
    });
    expect(registry.resolve('InputField')?.pattern).toBe('Input.*');
  });

  it('returns null for no match', () => {
    registry.load({ version: '1.0', mappings: [], fallbackBehavior: 'render-layers' });
    expect(registry.resolve('Unknown')).toBe(null);
  });

  it('returns configured fallback behavior', () => {
    registry.load({ version: '1.0', mappings: [], fallbackBehavior: 'skip' });
    expect(registry.getFallbackBehavior()).toBe('skip');
  });
});
