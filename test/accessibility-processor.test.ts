import {
  preserveAccessibilityMetadata,
  preserveHeadingHierarchy,
  preserveFormRelationships,
  applyAccessibilityPreservation
} from '../src/accessibility-processor';
import { NodeData } from '../src/types';

describe('Accessibility Preservation', () => {
  describe('preserveAccessibilityMetadata', () => {
    test('preserves ARIA attributes in node metadata', () => {
      const nodeData: NodeData = {
        'aria-label': 'Close dialog',
        role: 'button',
        'aria-expanded': 'false'
      };
      
      const result = preserveAccessibilityMetadata(nodeData);
      
      expect(result.accessibilityMetadata).toEqual({
        'aria-label': 'Close dialog',
        role: 'button',
        'aria-expanded': 'false'
      });
    });

    test('preserves form attributes', () => {
      const nodeData: NodeData = {
        for: 'email-input',
        id: 'email-label',
        required: true,
        disabled: false
      };
      
      const result = preserveAccessibilityMetadata(nodeData);
      
      expect(result.accessibilityMetadata).toEqual({
        for: 'email-input',
        id: 'email-label',
        required: true,
        disabled: false
      });
    });

    test('preserves image attributes', () => {
      const nodeData: NodeData = {
        alt: 'Company logo',
        title: 'Acme Corporation',
        longdesc: 'detailed-description.html'
      };
      
      const result = preserveAccessibilityMetadata(nodeData);
      
      expect(result.accessibilityMetadata).toEqual({
        alt: 'Company logo',
        title: 'Acme Corporation',
        longdesc: 'detailed-description.html'
      });
    });

    test('ignores non-accessibility attributes', () => {
      const nodeData: NodeData = {
        'aria-label': 'Button',
        color: 'red',
        fontSize: '16px',
        role: 'button'
      };
      
      const result = preserveAccessibilityMetadata(nodeData);
      
      expect(result.accessibilityMetadata).toEqual({
        'aria-label': 'Button',
        role: 'button'
      });
    });
  });

  describe('preserveHeadingHierarchy', () => {
    test('maintains heading hierarchy structure', () => {
      const nodes = [
        { tagName: 'H1', text: 'Main Title' },
        { tagName: 'H2', text: 'Section' },
        { tagName: 'H3', text: 'Subsection' }
      ];
      
      const result = preserveHeadingHierarchy(nodes);
      
      expect(result[0].headingLevel).toBe(1);
      expect(result[1].headingLevel).toBe(2);
      expect(result[2].headingLevel).toBe(3);
    });

    test('handles non-heading elements', () => {
      const nodes = [
        { tagName: 'H1', text: 'Title' },
        { tagName: 'P', text: 'Paragraph' },
        { tagName: 'H2', text: 'Section' }
      ];
      
      const result = preserveHeadingHierarchy(nodes);
      
      expect(result[0].headingLevel).toBe(1);
      expect(result[1].headingLevel).toBeUndefined();
      expect(result[2].headingLevel).toBe(2);
    });
  });

  describe('preserveFormRelationships', () => {
    test('preserves form label relationships', () => {
      const nodes = [
        { tagName: 'LABEL', for: 'email-input', text: 'Email' },
        { tagName: 'INPUT', id: 'email-input', type: 'email' }
      ];
      
      const result = preserveFormRelationships(nodes);
      
      expect(result.relationships).toContainEqual({
        type: 'label-for',
        from: 0,
        to: 1,
        attribute: 'for',
        value: 'email-input'
      });
    });

    test('preserves aria-labelledby relationships', () => {
      const nodes = [
        { tagName: 'H2', id: 'section-title', text: 'Personal Info' },
        { tagName: 'INPUT', 'aria-labelledby': 'section-title', type: 'text' }
      ];
      
      const result = preserveFormRelationships(nodes);
      
      expect(result.relationships).toContainEqual({
        type: 'aria-labelledby',
        from: 1,
        to: 0,
        attribute: 'aria-labelledby',
        value: 'section-title'
      });
    });

    test('handles missing relationships gracefully', () => {
      const nodes = [
        { tagName: 'LABEL', for: 'missing-input', text: 'Label' },
        { tagName: 'INPUT', id: 'different-input', type: 'text' }
      ];
      
      const result = preserveFormRelationships(nodes);
      
      expect(result.relationships).toHaveLength(0);
    });
  });

  describe('applyAccessibilityPreservation', () => {
    test('integrates accessibility preservation for button', () => {
      const nodeData: NodeData = {
        'aria-label': 'Close',
        role: 'button',
        text: 'X'
      };
      
      const result = applyAccessibilityPreservation(nodeData, 'BUTTON');
      
      expect(result.accessibilityMetadata).toEqual({
        'aria-label': 'Close',
        role: 'button'
      });
      expect(result.semanticRole).toBe('button');
    });

    test('integrates accessibility preservation for heading', () => {
      const nodeData: NodeData = {
        text: 'Main Title',
        id: 'main-heading'
      };
      
      const result = applyAccessibilityPreservation(nodeData, 'H1');
      
      expect(result.headingLevel).toBe(1);
      expect(result.semanticRole).toBe('heading');
      expect(result.accessibilityMetadata).toEqual({
        id: 'main-heading'
      });
    });
  });
});