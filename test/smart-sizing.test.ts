import { determineSizingMode, detectSizingConflicts } from '../src/preprocessor/layout';
import { NodeData } from '../src/types';

describe('Smart Sizing Detection', () => {
  describe('determineSizingMode', () => {
    it('should return FIXED for explicit pixel dimensions', () => {
      const node: NodeData = { width: 200, height: 100 };
      
      expect(determineSizingMode(node, 'horizontal')).toBe('FIXED');
      expect(determineSizingMode(node, 'vertical')).toBe('FIXED');
    });

    it('should return AUTO for percentage dimensions (conflict resolution handles FILL)', () => {
      const node: NodeData = { widthCSS: '100%', heightCSS: '50%' };
      
      expect(determineSizingMode(node, 'horizontal')).toBe('AUTO');
      expect(determineSizingMode(node, 'vertical')).toBe('AUTO');
    });

    it('should return AUTO for flex-grow (conflict resolution handles FILL)', () => {
      const node: NodeData = { flexGrow: 1 };
      
      expect(determineSizingMode(node, 'horizontal')).toBe('AUTO');
      expect(determineSizingMode(node, 'vertical')).toBe('AUTO');
    });

    it('should return AUTO for auto dimensions (HUG behavior)', () => {
      const node: NodeData = { widthCSS: 'auto', heightCSS: 'auto' };
      
      expect(determineSizingMode(node, 'horizontal')).toBe('AUTO');
      expect(determineSizingMode(node, 'vertical')).toBe('AUTO');
    });

    it('should return AUTO for content-based sizing (HUG behavior)', () => {
      const node: NodeData = { text: 'Hello World' };
      
      expect(determineSizingMode(node, 'horizontal')).toBe('AUTO');
      expect(determineSizingMode(node, 'vertical')).toBe('AUTO');
    });

    it('should default to AUTO when no explicit sizing (HUG behavior)', () => {
      const node: NodeData = {};
      
      expect(determineSizingMode(node, 'horizontal')).toBe('AUTO');
      expect(determineSizingMode(node, 'vertical')).toBe('AUTO');
    });
  });

  describe('detectSizingConflicts', () => {
    it('should detect no conflicts for non-flex containers', () => {
      const parent: NodeData = { display: 'block' };
      const children: NodeData[] = [{ flexGrow: 1 }];
      
      const result = detectSizingConflicts(parent, children);
      
      expect(result.hasConflicts).toBe(false);
      expect(result.recommendations).toHaveLength(0);
    });

    it('should detect conflicts when children need FILL in horizontal flex', () => {
      const parent: NodeData = { display: 'flex', flexDirection: 'row' };
      const children: NodeData[] = [
        { widthCSS: '100%' }, // FILL child
        { text: 'Hello' }     // AUTO child
      ];
      
      const result = detectSizingConflicts(parent, children);
      
      expect(result.hasConflicts).toBe(true);
      expect(result.recommendations).toHaveLength(1);
      expect(result.recommendations[0]).toEqual({
        parentSizing: 'FIXED',
        childIndex: 0
      });
    });

    it('should detect conflicts when children need FILL in vertical flex', () => {
      const parent: NodeData = { display: 'flex', flexDirection: 'column' };
      const children: NodeData[] = [
        { heightCSS: '100%' }, // FILL child
        { text: 'Hello' }      // AUTO child
      ];
      
      const result = detectSizingConflicts(parent, children);
      
      expect(result.hasConflicts).toBe(true);
      expect(result.recommendations).toHaveLength(1);
      expect(result.recommendations[0]).toEqual({
        parentSizing: 'FIXED',
        childIndex: 0
      });
    });

    it('should detect multiple FILL children', () => {
      const parent: NodeData = { display: 'flex' };
      const children: NodeData[] = [
        { flexGrow: 1 },
        { widthCSS: '100%' },
        { text: 'Hello' }
      ];
      
      const result = detectSizingConflicts(parent, children);
      
      expect(result.hasConflicts).toBe(true);
      expect(result.recommendations).toHaveLength(2);
      expect(result.recommendations[0].childIndex).toBe(0);
      expect(result.recommendations[1].childIndex).toBe(1);
    });

    it('should handle empty children array', () => {
      const parent: NodeData = { display: 'flex' };
      const children: NodeData[] = [];
      
      const result = detectSizingConflicts(parent, children);
      
      expect(result.hasConflicts).toBe(false);
      expect(result.recommendations).toHaveLength(0);
    });
  });
});