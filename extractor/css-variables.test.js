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

function mockComputed(values = {}) {
  return {
    getPropertyValue: (prop) => values[prop] || '',
  };
}

// --- Tests ---

describe('extractCssVariables', () => {
  it('captures var(--name) from stylesheet rule', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'var(--primary)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, null);

    expect(result).toEqual({ color: '--primary' });
  });

  it('captures var(--x) from inline style', () => {
    const element = mockElement({
      inlineStyle: { backgroundColor: 'var(--bg-surface)' },
    });

    const result = extractCssVariables(element, mockStyleSheets([]), null);

    expect(result).toEqual({ backgroundColor: '--bg-surface' });
  });

  it('returns undefined when no variables used', () => {
    const element = mockElement({ inlineStyle: { color: '#fff' } });
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'red' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, null);

    expect(result).toBeUndefined();
  });

  it('handles cross-origin stylesheet errors gracefully', () => {
    const element = mockElement();
    const crossOriginSheet = {
      get cssRules() { throw new DOMException('Blocked by CORS'); },
    };
    const goodSheet = {
      cssRules: [{ selectorText: '.btn', style: { color: 'var(--primary)' } }],
    };

    const result = extractCssVariables(element, [crossOriginSheet, goodSheet], null);

    expect(result).toEqual({ color: '--primary' });
  });

  it('extracts variable name from var(--name, fallback) syntax', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn', style: { color: 'var(--primary, #333)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, null);

    expect(result).toEqual({ color: '--primary' });
  });

  it('only captures properties in the allowed list', () => {
    const element = mockElement();
    const styleSheets = mockStyleSheets([
      [{ selector: '.x', style: { color: 'var(--c)', zIndex: 'var(--z)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, null);

    expect(result).toEqual({ color: '--c' });
  });
});

describe('resolved-value matching (border, background, outline, font)', () => {
  it('maps background shorthand to backgroundColor', () => {
    const element = mockElement();
    const computed = mockComputed({
      '--bg-surface': '#FEF2F2',
      'background-color': 'rgb(254, 242, 242)',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.card', style: { background: 'var(--bg-surface)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ backgroundColor: '--bg-surface' });
  });

  it('maps border shorthand var to borderColor', () => {
    const element = mockElement();
    const computed = mockComputed({
      '--color-burgundy': 'rgb(128, 0, 32)',
      'border-color': 'rgb(128, 0, 32)',
      'border-width': '4px',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.card', style: { border: '4px solid var(--color-burgundy)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ borderColor: '--color-burgundy' });
  });

  it('maps border-bottom var to borderBottomColor', () => {
    const element = mockElement();
    const computed = mockComputed({
      '--color-burgundy': 'rgb(128, 0, 32)',
      'border-bottom-color': 'rgb(128, 0, 32)',
      'border-bottom-width': '4px',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.tab', style: { borderBottom: '4px solid var(--color-burgundy)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ borderBottomColor: '--color-burgundy' });
  });

  it('maps outline shorthand var to outlineColor', () => {
    const element = mockElement();
    const computed = mockComputed({
      '--focus-ring': 'rgb(0, 100, 255)',
      'outline-color': 'rgb(0, 100, 255)',
      'outline-width': '2px',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.btn:focus', style: { outline: '2px solid var(--focus-ring)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ outlineColor: '--focus-ring' });
  });

  it('maps font shorthand var to fontSize', () => {
    const element = mockElement();
    const computed = mockComputed({
      '--text-lg': '18px',
      'font-size': '18px',
      'font-family': 'Inter',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.heading', style: { font: 'bold var(--text-lg) Inter' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ fontSize: '--text-lg' });
  });

  it('maps background shorthand from inline style', () => {
    const element = mockElement({
      inlineStyle: { background: 'var(--bg-primary)' },
    });
    const computed = mockComputed({
      '--bg-primary': 'rgb(0, 0, 255)',
      'background-color': 'rgb(0, 0, 255)',
    });

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result).toEqual({ backgroundColor: '--bg-primary' });
  });

  it('prefers explicit longhand over shorthand', () => {
    const element = mockElement({
      inlineStyle: { backgroundColor: 'var(--explicit)' },
    });
    const computed = mockComputed({
      '--shorthand': 'rgb(0, 0, 255)',
      'background-color': 'rgb(0, 0, 255)',
    });
    const styleSheets = mockStyleSheets([
      [{ selector: '.card', style: { background: 'var(--shorthand)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({ backgroundColor: '--explicit' });
  });
});

describe('positional expansion (padding, margin)', () => {
  it('expands padding with single var to all sides', () => {
    const element = mockElement({
      inlineStyle: { padding: 'var(--spacing-md)' },
    });
    const computed = mockComputed({ '--spacing-md': '16px' });

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result).toEqual({
      paddingTop: '--spacing-md',
      paddingRight: '--spacing-md',
      paddingBottom: '--spacing-md',
      paddingLeft: '--spacing-md',
    });
  });

  it('expands padding with two vars to vertical/horizontal', () => {
    const element = mockElement({
      inlineStyle: { padding: 'var(--fi-space-md) var(--fi-space-lg)' },
    });
    const computed = mockComputed({});

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result).toEqual({
      paddingTop: '--fi-space-md',
      paddingRight: '--fi-space-lg',
      paddingBottom: '--fi-space-md',
      paddingLeft: '--fi-space-lg',
    });
  });

  it('expands padding with three vars', () => {
    const element = mockElement({
      inlineStyle: { padding: 'var(--top) var(--horiz) var(--bot)' },
    });
    const computed = mockComputed({});

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result).toEqual({
      paddingTop: '--top',
      paddingRight: '--horiz',
      paddingBottom: '--bot',
      paddingLeft: '--horiz',
    });
  });

  it('expands padding with four vars', () => {
    const element = mockElement({
      inlineStyle: { padding: 'var(--t) var(--r) var(--b) var(--l)' },
    });
    const computed = mockComputed({});

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result).toEqual({
      paddingTop: '--t',
      paddingRight: '--r',
      paddingBottom: '--b',
      paddingLeft: '--l',
    });
  });

  it('expands margin shorthand from stylesheet rule', () => {
    const element = mockElement();
    const computed = mockComputed({});
    const styleSheets = mockStyleSheets([
      [{ selector: '.card', style: { margin: 'var(--space-sm) var(--space-lg)' } }],
    ]);

    const result = extractCssVariables(element, styleSheets, computed);

    expect(result).toEqual({
      marginTop: '--space-sm',
      marginRight: '--space-lg',
      marginBottom: '--space-sm',
      marginLeft: '--space-lg',
    });
  });

  it('skips non-var tokens in positional shorthand', () => {
    const element = mockElement({
      inlineStyle: { padding: '8px var(--space-lg)' },
    });
    const computed = mockComputed({});

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    // 8px is not a var, only horizontal sides get bound
    expect(result).toEqual({
      paddingRight: '--space-lg',
      paddingLeft: '--space-lg',
    });
  });

  it('does not overwrite existing longhand with shorthand expansion', () => {
    const element = mockElement({
      inlineStyle: { paddingTop: 'var(--explicit-top)', padding: 'var(--all-sides)' },
    });
    const computed = mockComputed({});

    const result = extractCssVariables(element, mockStyleSheets([]), computed);

    expect(result.paddingTop).toBe('--explicit-top');
    expect(result.paddingRight).toBe('--all-sides');
  });
});
