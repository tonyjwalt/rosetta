import { describe, it, expect } from 'bun:test';
import { coerceToFigmaVariant, serializeForVariant } from '../props-extractor';

describe('coerceToFigmaVariant', () => {
  it('converts boolean true to True', () => {
    expect(coerceToFigmaVariant(true)).toBe('True');
  });

  it('converts boolean false to False', () => {
    expect(coerceToFigmaVariant(false)).toBe('False');
  });

  it('converts null to Default', () => {
    expect(coerceToFigmaVariant(null)).toBe('Default');
  });

  it('converts undefined to Default', () => {
    expect(coerceToFigmaVariant(undefined)).toBe('Default');
  });

  it('converts string passthrough', () => {
    expect(coerceToFigmaVariant('primary')).toBe('primary');
  });

  it('converts number to string', () => {
    expect(coerceToFigmaVariant(42)).toBe('42');
  });
});

describe('serializeForVariant', () => {
  it('maps props to variant properties', () => {
    const props = { variant: 'primary', size: 'large', disabled: true };
    const variantMap = { variant: 'Variant', size: 'Size', disabled: 'State' };
    
    expect(serializeForVariant(props, variantMap)).toEqual({
      Variant: 'primary',
      Size: 'large',
      State: 'True'
    });
  });

  it('skips undefined props', () => {
    const props = { variant: 'primary', size: undefined };
    const variantMap = { variant: 'Variant', size: 'Size' };
    
    expect(serializeForVariant(props, variantMap)).toEqual({
      Variant: 'primary'
    });
  });
});