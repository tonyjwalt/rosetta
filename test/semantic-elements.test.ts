import { recognizeSemanticElement } from '../src/semantic-processor';
import { SemanticElementInfo } from '../src/types';

describe('HTML Semantic Element Recognition', () => {
  describe('Structural Elements', () => {
    test('header element gets structural category', () => {
      const element = { tagName: 'HEADER', textContent: 'Site Header' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('header');
    });

    test('nav element gets structural category', () => {
      const element = { tagName: 'NAV', textContent: 'Navigation' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('nav');
    });

    test('main element gets structural category', () => {
      const element = { tagName: 'MAIN', textContent: 'Main Content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('main');
    });

    test('section element gets structural category', () => {
      const element = { tagName: 'SECTION', textContent: 'Section Content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('section');
    });

    test('article element gets structural category', () => {
      const element = { tagName: 'ARTICLE', textContent: 'Article Content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('article');
    });

    test('aside element gets structural category', () => {
      const element = { tagName: 'ASIDE', textContent: 'Sidebar Content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('aside');
    });

    test('footer element gets structural category', () => {
      const element = { tagName: 'FOOTER', textContent: 'Footer Content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('footer');
    });
  });

  describe('Content Elements', () => {
    test('paragraph element gets content category', () => {
      const element = { tagName: 'P', textContent: 'Paragraph text' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('paragraph');
    });

    test('h1 element gets content category with heading level', () => {
      const element = { tagName: 'H1', textContent: 'Main Title' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('heading');
      expect(result.headingLevel).toBe(1);
    });

    test('h3 element gets content category with heading level', () => {
      const element = { tagName: 'H3', textContent: 'Subtitle' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('heading');
      expect(result.headingLevel).toBe(3);
    });

    test('ul element gets content category', () => {
      const element = { tagName: 'UL', textContent: 'List items' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('list');
    });

    test('li element gets content category', () => {
      const element = { tagName: 'LI', textContent: 'List item' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('list-item');
    });

    test('blockquote element gets content category', () => {
      const element = { tagName: 'BLOCKQUOTE', textContent: 'Quote text' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('blockquote');
    });
  });

  describe('Interactive Elements', () => {
    test('button element gets interactive category', () => {
      const element = { tagName: 'BUTTON', textContent: 'Click me' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('interactive');
      expect(result.elementType).toBe('button');
    });

    test('input element gets interactive category', () => {
      const element = { tagName: 'INPUT', type: 'text' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('interactive');
      expect(result.elementType).toBe('input');
    });

    test('form element gets interactive category', () => {
      const element = { tagName: 'FORM', textContent: 'Form content' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('interactive');
      expect(result.elementType).toBe('form');
    });
  });

  describe('Media Elements', () => {
    test('img element gets media category', () => {
      const element = { tagName: 'IMG', src: 'image.jpg', alt: 'Image' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('media');
      expect(result.elementType).toBe('image');
    });

    test('video element gets media category', () => {
      const element = { tagName: 'VIDEO', src: 'video.mp4' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('media');
      expect(result.elementType).toBe('video');
    });

    test('svg element gets media category', () => {
      const element = { tagName: 'SVG', textContent: '<path d="..."/>' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('media');
      expect(result.elementType).toBe('svg');
    });
  });

  describe('Generic Elements', () => {
    test('div element gets structural category as fallback', () => {
      const element = { tagName: 'DIV', textContent: 'Generic container' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('generic-container');
    });

    test('span element gets content category as fallback', () => {
      const element = { tagName: 'SPAN', textContent: 'Inline text' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('content');
      expect(result.elementType).toBe('generic-inline');
    });
  });

  describe('Case Insensitivity', () => {
    test('lowercase tagName works correctly', () => {
      const element = { tagName: 'header', textContent: 'Site Header' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('structural');
      expect(result.elementType).toBe('header');
    });

    test('mixed case tagName works correctly', () => {
      const element = { tagName: 'Button', textContent: 'Click me' };
      const result = recognizeSemanticElement(element);
      expect(result.category).toBe('interactive');
      expect(result.elementType).toBe('button');
    });
  });
});