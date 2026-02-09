import { getElementDefaults } from '../src/html-defaults';
import { applyElementDefaults } from '../src/semantic-processor';
import { NodeData } from '../src/types';

describe('HTML Default Styling', () => {
  describe('Heading Elements', () => {
    test('h1 elements get proper default typography', () => {
      const h1Defaults = getElementDefaults('h1');
      expect(h1Defaults.fontSize).toBe(32); // 2em default
      expect(h1Defaults.fontWeight).toBe('bold');
      expect(h1Defaults.margin?.top).toBe(21.44); // 0.67em
      expect(h1Defaults.margin?.bottom).toBe(21.44);
      expect(h1Defaults.display).toBe('block');
    });

    test('h2 elements get proper default typography', () => {
      const h2Defaults = getElementDefaults('h2');
      expect(h2Defaults.fontSize).toBe(24); // 1.5em default
      expect(h2Defaults.fontWeight).toBe('bold');
      expect(h2Defaults.margin?.top).toBe(19.92); // 0.83em
      expect(h2Defaults.margin?.bottom).toBe(19.92);
    });

    test('h6 elements get proper default typography', () => {
      const h6Defaults = getElementDefaults('h6');
      expect(h6Defaults.fontSize).toBe(10.72); // 0.67em default
      expect(h6Defaults.fontWeight).toBe('bold');
      expect(h6Defaults.margin?.top).toBe(21.44); // 2.33em
      expect(h6Defaults.margin?.bottom).toBe(21.44);
    });
  });

  describe('Content Elements', () => {
    test('p elements get proper default spacing', () => {
      const pDefaults = getElementDefaults('p');
      expect(pDefaults.margin?.top).toBe(16); // 1em
      expect(pDefaults.margin?.bottom).toBe(16);
      expect(pDefaults.display).toBe('block');
    });

    test('blockquote elements get proper indentation', () => {
      const blockquoteDefaults = getElementDefaults('blockquote');
      expect(blockquoteDefaults.margin?.left).toBe(40); // 40px default
      expect(blockquoteDefaults.margin?.right).toBe(40);
      expect(blockquoteDefaults.margin?.top).toBe(16);
      expect(blockquoteDefaults.margin?.bottom).toBe(16);
    });
  });

  describe('List Elements', () => {
    test('ul elements get proper default spacing', () => {
      const ulDefaults = getElementDefaults('ul');
      expect(ulDefaults.margin?.top).toBe(16); // 1em
      expect(ulDefaults.margin?.bottom).toBe(16);
      expect(ulDefaults.padding?.left).toBe(40); // 40px default
      expect(ulDefaults.display).toBe('block');
    });

    test('ol elements get proper default spacing', () => {
      const olDefaults = getElementDefaults('ol');
      expect(olDefaults.margin?.top).toBe(16);
      expect(olDefaults.margin?.bottom).toBe(16);
      expect(olDefaults.padding?.left).toBe(40);
      expect(olDefaults.display).toBe('block');
    });

    test('li elements get proper list styling', () => {
      const liDefaults = getElementDefaults('li');
      expect(liDefaults.display).toBe('list-item');
    });
  });

  describe('Form Elements', () => {
    test('button elements get proper default styling', () => {
      const buttonDefaults = getElementDefaults('button');
      expect(buttonDefaults.display).toBe('inline-block');
      expect(buttonDefaults.padding?.top).toBe(2);
      expect(buttonDefaults.padding?.bottom).toBe(2);
      expect(buttonDefaults.padding?.left).toBe(6);
      expect(buttonDefaults.padding?.right).toBe(6);
      expect(buttonDefaults.borderWidth).toBe(2);
    });

    test('input elements get proper default styling', () => {
      const inputDefaults = getElementDefaults('input');
      expect(inputDefaults.display).toBe('inline-block');
      expect(inputDefaults.padding?.top).toBe(1);
      expect(inputDefaults.padding?.bottom).toBe(1);
      expect(inputDefaults.padding?.left).toBe(2);
      expect(inputDefaults.padding?.right).toBe(2);
      expect(inputDefaults.borderWidth).toBe(2);
    });
  });

  describe('Inline Elements', () => {
    test('strong elements get bold font weight', () => {
      const strongDefaults = getElementDefaults('strong');
      expect(strongDefaults.fontWeight).toBe('bold');
      expect(strongDefaults.display).toBe('inline');
    });

    test('em elements get italic font style', () => {
      const emDefaults = getElementDefaults('em');
      expect(emDefaults.fontStyle).toBe('italic');
      expect(emDefaults.display).toBe('inline');
    });

    test('code elements get monospace font', () => {
      const codeDefaults = getElementDefaults('code');
      expect(codeDefaults.fontFamily).toBe('monospace');
      expect(codeDefaults.display).toBe('inline');
    });
  });

  describe('Generic Elements', () => {
    test('div elements get block display', () => {
      const divDefaults = getElementDefaults('div');
      expect(divDefaults.display).toBe('block');
    });

    test('span elements get inline display', () => {
      const spanDefaults = getElementDefaults('span');
      expect(spanDefaults.display).toBe('inline');
    });
  });

  describe('Default Style Application', () => {
    test('applies defaults without overriding existing properties', () => {
      const nodeData: NodeData = {
        fontSize: 20, // Custom size
        text: 'Custom heading'
      };
      
      const result = applyElementDefaults(nodeData, 'h1');
      
      // Should keep custom fontSize
      expect(result.fontSize).toBe(20);
      // Should apply default fontWeight
      expect(result.fontWeight).toBe('bold');
      // Should apply default display
      expect(result.display).toBe('block');
      // Should apply default margins
      expect(result.margin?.top).toBe(21.44);
    });

    test('applies all defaults when no properties exist', () => {
      const nodeData: NodeData = {
        text: 'Paragraph text'
      };
      
      const result = applyElementDefaults(nodeData, 'p');
      
      expect(result.display).toBe('block');
      expect(result.margin?.top).toBe(16);
      expect(result.margin?.bottom).toBe(16);
    });

    test('handles unknown elements gracefully', () => {
      const nodeData: NodeData = {
        text: 'Unknown element'
      };
      
      const result = applyElementDefaults(nodeData, 'unknown-tag');
      
      // Should return original data unchanged
      expect(result).toEqual(nodeData);
    });
  });
});