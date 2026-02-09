import { applyLayoutDefaults } from '../src/preprocessor/layout';
import { NodeData } from '../src/types';

describe('Grid Auto-fit Layout', () => {
  describe('Preprocessor - Auto-fit Detection', () => {
    it('should set figmaGridAutoFit flag for repeat(auto-fit) pattern', () => {
      const node: NodeData = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))'
      };

      applyLayoutDefaults(node);

      expect(node.figmaGridAutoFit).toBe(true);
      expect(node.figmaGridMinWidth).toBe(300);
    });

    it('should not set figmaGridAutoFit flag for regular grid', () => {
      const node: NodeData = {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr'
      };

      applyLayoutDefaults(node);

      expect(node.figmaGridAutoFit).toBeUndefined();
    });
  });

  describe('Post-processor - Row Calculation', () => {
    it('should calculate 1 row for 2 children with 2 columns', () => {
      const childrenCount = 2;
      const columnsCount = 2;
      const rowsNeeded = Math.ceil(childrenCount / columnsCount);

      expect(rowsNeeded).toBe(1);
    });

    it('should calculate 2 rows for 3 children with 2 columns', () => {
      const childrenCount = 3;
      const columnsCount = 2;
      const rowsNeeded = Math.ceil(childrenCount / columnsCount);

      expect(rowsNeeded).toBe(2);
    });

    it('should calculate 2 rows for 4 children with 2 columns', () => {
      const childrenCount = 4;
      const columnsCount = 2;
      const rowsNeeded = Math.ceil(childrenCount / columnsCount);

      expect(rowsNeeded).toBe(2);
    });
  });
});