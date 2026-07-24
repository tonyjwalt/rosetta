import { describe, it, expect } from 'bun:test';
import { extractFormText } from './extract-form-text.js';

// --- Mock helpers ---

function mockElement({ tag = 'INPUT', value = '', placeholder = '', type = 'text' } = {}) {
  return {
    tagName: tag,
    value,
    placeholder,
    type,
    getAttribute(name) {
      if (name === 'placeholder') return placeholder;
      if (name === 'type') return type;
      if (name === 'value') return value;
      return null;
    },
  };
}

function mockComputedStyle(overrides = {}) {
  return {
    color: 'rgb(0, 0, 0)',
    fontSize: '14px',
    fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
    fontWeight: '400',
    fontStyle: 'normal',
    lineHeight: '20px',
    letterSpacing: '0px',
    textDecoration: 'none solid rgb(0, 0, 0)',
    textTransform: 'none',
    textAlign: 'start',
    ...overrides,
  };
}

// --- Tests ---

describe('extractFormText', () => {
  describe('returns null for non-form elements', () => {
    it('DIV element returns null', () => {
      const element = { tagName: 'DIV', value: '', placeholder: '' };
      const result = extractFormText(element, mockComputedStyle(), mockComputedStyle());
      expect(result).toBeNull();
    });

    it('SPAN element returns null', () => {
      const element = { tagName: 'SPAN', value: '', placeholder: '' };
      const result = extractFormText(element, mockComputedStyle(), mockComputedStyle());
      expect(result).toBeNull();
    });
  });

  describe('placeholder text capture', () => {
    it('captures placeholder as text when input has no value', () => {
      const element = mockElement({ placeholder: 'Ask a question...' });
      const style = mockComputedStyle();
      const placeholderStyle = mockComputedStyle({ color: 'rgb(153, 153, 153)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.text).toBe('Ask a question...');
      expect(result.isPlaceholder).toBe(true);
    });

    it('uses ::placeholder color, not element color', () => {
      const element = mockElement({ placeholder: 'Search products' });
      const style = mockComputedStyle({ color: 'rgb(0, 0, 0)' });
      const placeholderStyle = mockComputedStyle({ color: 'rgb(229, 62, 62)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.color).toBe('rgb(229, 62, 62)');
    });

    it('captures font properties from element computed style', () => {
      const element = mockElement({ placeholder: 'Enter email' });
      const style = mockComputedStyle({
        fontSize: '16px',
        fontFamily: 'Georgia',
        fontWeight: '700',
        lineHeight: '24px',
        letterSpacing: '1.5px',
      });
      const placeholderStyle = mockComputedStyle({ color: 'rgb(100, 100, 100)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.fontSize).toBe(16);
      expect(result.fontFamily).toBe('Georgia');
      expect(result.fontWeight).toBe('700');
      expect(result.lineHeight).toBe('24px');
      expect(result.letterSpacing).toBe(1.5);
    });

    it('returns null when placeholder is empty string', () => {
      const element = mockElement({ placeholder: '' });
      const style = mockComputedStyle();
      const placeholderStyle = mockComputedStyle();

      const result = extractFormText(element, style, placeholderStyle);

      expect(result).toBeNull();
    });
  });

  describe('value takes priority over placeholder', () => {
    it('uses value as text when input has a value', () => {
      const element = mockElement({ value: 'Typed text', placeholder: 'This should not show' });
      const style = mockComputedStyle({ color: 'rgb(51, 51, 51)' });
      const placeholderStyle = mockComputedStyle({ color: 'rgb(153, 153, 153)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.text).toBe('Typed text');
      expect(result.isPlaceholder).toBe(false);
    });

    it('uses element color (not placeholder color) when value is present', () => {
      const element = mockElement({ value: 'Real content', placeholder: 'Placeholder' });
      const style = mockComputedStyle({ color: 'rgb(51, 51, 51)' });
      const placeholderStyle = mockComputedStyle({ color: 'rgb(153, 153, 153)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.color).toBe('rgb(51, 51, 51)');
    });
  });

  describe('textarea support', () => {
    it('captures textarea placeholder', () => {
      const element = mockElement({ tag: 'TEXTAREA', placeholder: 'Write your message...' });
      const style = mockComputedStyle();
      const placeholderStyle = mockComputedStyle({ color: 'rgb(160, 160, 160)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.text).toBe('Write your message...');
      expect(result.isPlaceholder).toBe(true);
      expect(result.color).toBe('rgb(160, 160, 160)');
    });

    it('captures textarea value over placeholder', () => {
      const element = mockElement({ tag: 'TEXTAREA', value: 'User typed this', placeholder: 'Placeholder' });
      const style = mockComputedStyle({ color: 'rgb(0, 0, 0)' });
      const placeholderStyle = mockComputedStyle({ color: 'rgb(150, 150, 150)' });

      const result = extractFormText(element, style, placeholderStyle);

      expect(result.text).toBe('User typed this');
      expect(result.isPlaceholder).toBe(false);
    });
  });
});
