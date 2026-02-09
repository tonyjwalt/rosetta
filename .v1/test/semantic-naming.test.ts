import { generateSemanticName, handleDuplicateNames } from '../src/semantic-naming';

describe('Semantic Layer Naming', () => {
  describe('generateSemanticName', () => {
    test('h1 elements get heading with content', () => {
      const name = generateSemanticName('h1', { text: 'Page Title' });
      expect(name).toBe('Heading 1: Page Title');
    });

    test('h2 elements get heading with content', () => {
      const name = generateSemanticName('h2', { text: 'Section Title' });
      expect(name).toBe('Heading 2: Section Title');
    });

    test('button elements get action-based names', () => {
      const name = generateSemanticName('button', { text: 'Submit Form' });
      expect(name).toBe('Button: Submit Form');
    });

    test('nav elements get navigation names', () => {
      const name = generateSemanticName('nav', { text: 'Main Menu' });
      expect(name).toBe('Navigation: Main Menu');
    });

    test('article elements get content names', () => {
      const name = generateSemanticName('article', { text: 'Blog Post Title' });
      expect(name).toBe('Article: Blog Post Title');
    });

    test('input elements get form field names', () => {
      const name = generateSemanticName('input', { placeholder: 'Enter email' });
      expect(name).toBe('Input: Enter email');
    });

    test('elements without content get type-only names', () => {
      const name = generateSemanticName('div', {});
      expect(name).toBe('Div');
    });

    test('uses aria-label when available', () => {
      const name = generateSemanticName('button', { 'aria-label': 'Close dialog' });
      expect(name).toBe('Button: Close dialog');
    });

    test('truncates long content', () => {
      const longText = 'This is a very long text that should be truncated because it exceeds the maximum length';
      const name = generateSemanticName('p', { text: longText });
      expect(name).toBe('Paragraph: This is a very long text that should be truncated because it exceeds the maxi...');
    });
  });

  describe('handleDuplicateNames', () => {
    test('handles duplicate names with smart numbering', () => {
      const names = ['Button: Submit', 'Button: Submit'];
      const result = handleDuplicateNames(names);
      expect(result).toEqual(['Button: Submit', 'Button: Submit 2']);
    });

    test('handles multiple duplicates', () => {
      const names = ['Heading 1: Title', 'Heading 1: Title', 'Heading 1: Title'];
      const result = handleDuplicateNames(names);
      expect(result).toEqual(['Heading 1: Title', 'Heading 1: Title 2', 'Heading 1: Title 3']);
    });

    test('preserves unique names unchanged', () => {
      const names = ['Button: Submit', 'Button: Cancel', 'Input: Email'];
      const result = handleDuplicateNames(names);
      expect(result).toEqual(['Button: Submit', 'Button: Cancel', 'Input: Email']);
    });

    test('handles empty array', () => {
      const names: string[] = [];
      const result = handleDuplicateNames(names);
      expect(result).toEqual([]);
    });
  });
});