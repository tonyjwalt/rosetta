import { describe, it, expect } from 'bun:test';
import { extractCssVariables } from './css-variables.js';

// --- DOM Mocks ---

function mockElement({ inlineStyle = {}, matches = () => true } = {}) {
  return {
    style: inlineStyle,
    matches,
  };
}

function mockStyleSheets(sheets) {
  return sheets.map(rules => ({
    cssRules: rules.map(r => ({
      selectorText: r.selector,
      style: r.style,
    })),
  }));
}

// --- Tests ---

describe('extractCssVariables', () => {
  it('captures var(--name) from stylesheet rule', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'var(--primary)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets);

    expect(result).toEqual({ color: '--primary' });
  });

  it('captures var(--x) from inline style', () => {
    const element = mockElement({
      inlineStyle: { backgroundColor: 'var(--bg-surface)' },
    });
    const styleSheets = mockStyleSheets([]);

    const result = extractCssVariables(element, styleSheets);

    expect(result).toEqual({ backgroundColor: '--bg-surface' });
  });

  it('returns undefined when no variables used', () => {
    const element = mockElement({ inlineStyle: { color: '#fff' } });
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'red' } }],
    ]);

    const result = extractCssVariables(element, styleSheets);

    expect(result).toBeUndefined();
  });

  it('captures shorthand property like padding: var(--spacing-4)', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.card', style: { padding: 'var(--spacing-4)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets);

    expect(result).toEqual({ padding: '--spacing-4' });
  });

  it('handles cross-origin stylesheet errors gracefully', () => {
    const element = mockElement();
    const crossOriginSheet = {
      get cssRules() { throw new DOMException('Blocked by CORS'); },
    };
    const goodSheet = {
      cssRules: [{ selectorText: '.btn', style: { color: 'var(--primary)' } }],
    };

    const result = extractCssVariables(element, [crossOriginSheet, goodSheet]);

    expect(result).toEqual({ color: '--primary' });
  });

  it('extracts variable name from var(--name, fallback) syntax', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'var(--primary, #333)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets);

    expect(result).toEqual({ color: '--primary' });
  });

  it('only captures properties in the allowed list', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.x', style: { color: 'var(--c)', zIndex: 'var(--z)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets);

    // zIndex is not in VARIABLE_PROPERTIES — should be ignored
    expect(result).toEqual({ color: '--c' });
  });
});
