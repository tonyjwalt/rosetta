import { describe, it, expect } from 'bun:test';
import { extractChildNodes } from './extract-child-nodes.js';

// --- DOM Mocks ---

function textNode(text) {
  return { nodeType: 3, textContent: text }; // Node.TEXT_NODE = 3
}

function elementNode(tag = 'SPAN') {
  return { nodeType: 1, tagName: tag }; // Node.ELEMENT_NODE = 1
}

const defaultStyle = {
  color: 'rgb(0, 0, 0)',
  fontSize: '16px',
  fontFamily: 'Arial',
  fontWeight: '400',
  fontStyle: 'normal',
  textAlign: 'left',
  lineHeight: '24px',
  letterSpacing: '0px',
  textDecoration: 'none',
  textTransform: 'none',
};

// --- Tests ---

describe('extractChildNodes', () => {
  it('whitespace-only text nodes are skipped', () => {
    const childNodes = [
      textNode('\n    '),
      elementNode('SPAN'),
      textNode('  \t  '),
      elementNode('SPAN'),
      textNode('\n'),
    ];

    const result = extractChildNodes(childNodes, defaultStyle, undefined);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ type: 'element', node: childNodes[1] });
    expect(result[1]).toEqual({ type: 'element', node: childNodes[3] });
  });

  it('single text node returns empty array (parent optimization handles it)', () => {
    const childNodes = [textNode('Hello world')];

    const result = extractChildNodes(childNodes, defaultStyle, undefined);

    expect(result).toEqual([]);
  });

  it('text nodes inherit styling from parent computed style', () => {
    const customStyle = {
      color: 'rgb(255, 0, 0)',
      fontSize: '20px',
      fontFamily: 'Georgia',
      fontWeight: '700',
      fontStyle: 'italic',
      textAlign: 'center',
      lineHeight: '28px',
      letterSpacing: '1.5px',
      textDecoration: 'underline',
      textTransform: 'uppercase',
    };
    const childNodes = [elementNode('SPAN'), textNode('Hello')];

    const result = extractChildNodes(childNodes, customStyle, undefined);

    expect(result[1]).toMatchObject({
      color: 'rgb(255, 0, 0)',
      fontSize: 20,
      fontFamily: 'Georgia',
      fontWeight: '700',
      fontStyle: 'italic',
      textAlign: 'center',
      lineHeight: '28px',
      letterSpacing: 1.5,
      textDecoration: 'underline',
      textTransform: 'uppercase',
    });
  });

  it('cssVariables from parent propagates to text nodes', () => {
    const vars = { color: '--brand-primary' };
    const childNodes = [elementNode('SPAN'), textNode('styled text')];

    const result = extractChildNodes(childNodes, defaultStyle, vars);

    expect(result[1].cssVariables).toEqual({ color: '--brand-primary' });
  });

  it('mixed content produces 3 children in DOM order', () => {
    const childNodes = [
      elementNode('SPAN'),
      textNode(' You pay '),
      elementNode('SPAN'),
    ];

    const result = extractChildNodes(childNodes, defaultStyle, undefined);

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ type: 'element', node: childNodes[0] });
    expect(result[1]).toMatchObject({ type: 'text', tag: 'TEXT_NODE', text: ' You pay ', display: 'inline' });
    expect(result[2]).toEqual({ type: 'element', node: childNodes[2] });
  });

  it('collapses whitespace like browser but preserves boundary spaces', () => {
    const childNodes = [
      elementNode('SPAN'),
      textNode('\n          You pay '),
      elementNode('SPAN'),
      textNode(' per year than the typical residential property\n        '),
    ];

    const result = extractChildNodes(childNodes, defaultStyle, undefined);

    expect(result[1]).toMatchObject({ text: ' You pay ' });
    expect(result[3]).toMatchObject({ text: ' per year than the typical residential property ' });
  });
});
