/**
 * Test to verify that gap values are correctly applied to Figma frames
 */

import { applyLayout } from '../src/node-factory';
import { NodeData } from '../src/types';

// Mock Figma API
const mockFrame = {
  layoutMode: 'NONE' as any,
  itemSpacing: 0,
  counterAxisSpacing: 0,
  primaryAxisSizingMode: 'FIXED' as any,
  counterAxisSizingMode: 'FIXED' as any,
  primaryAxisAlignItems: 'MIN' as any,
  counterAxisAlignItems: 'MIN' as any,
  paddingTop: 0,
  paddingRight: 0,
  paddingBottom: 0,
  paddingLeft: 0,
  layoutWrap: 'NO_WRAP' as any
};

describe('Gap Application', () => {
  beforeEach(() => {
    // Reset mock frame
    Object.assign(mockFrame, {
      layoutMode: 'NONE',
      itemSpacing: 0,
      counterAxisSpacing: 0,
      primaryAxisSizingMode: 'FIXED',
      counterAxisSizingMode: 'FIXED',
      primaryAxisAlignItems: 'MIN',
      counterAxisAlignItems: 'MIN',
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      layoutWrap: 'NO_WRAP'
    });
  });

  it('should apply gap to flex container', () => {
    const flexData: NodeData = {
      display: 'flex',
      flexDirection: 'row',
      gap: 16,
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
      // Add preprocessed Figma layout fields
      figmaLayoutMode: 'HORIZONTAL',
      figmaPrimaryAxisSizingMode: 'AUTO',
      figmaCounterAxisSizingMode: 'AUTO',
      figmaLayoutWrap: 'NO_WRAP',
      figmaItemSpacing: 16,
      figmaCounterAxisSpacing: 0
    };

    const result = applyLayout(mockFrame as any, flexData);

    expect(result.layoutMode).toBe('HORIZONTAL');
    expect(result.itemSpacing).toBe(16);
  });

  it('should apply gap to flex container with wrap', () => {
    const flexData: NodeData = {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
      // Add preprocessed Figma layout fields
      figmaLayoutMode: 'HORIZONTAL',
      figmaPrimaryAxisSizingMode: 'AUTO',
      figmaCounterAxisSizingMode: 'AUTO',
      figmaLayoutWrap: 'WRAP',
      figmaItemSpacing: 16,
      figmaCounterAxisSpacing: 16
    };

    const result = applyLayout(mockFrame as any, flexData);

    expect(result.layoutMode).toBe('HORIZONTAL');
    expect(result.itemSpacing).toBe(16);
    expect(result.counterAxisSpacing).toBe(16);
    expect(result.layoutWrap).toBe('WRAP');
  });

  it('should not apply gap to block container', () => {
    const blockData: NodeData = {
      display: 'block',
      gap: 16, // This should be ignored for block layout
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
      // Add preprocessed Figma layout fields
      figmaLayoutMode: 'VERTICAL',
      figmaPrimaryAxisSizingMode: 'AUTO',
      figmaCounterAxisSizingMode: 'AUTO',
      figmaLayoutWrap: 'NO_WRAP',
      figmaItemSpacing: 0,
      figmaCounterAxisSpacing: 0
    };

    const result = applyLayout(mockFrame as any, blockData);

    expect(result.layoutMode).toBe('VERTICAL');
    expect(result.itemSpacing).toBe(0); // Should remain 0 for block layout
  });

  it('should handle missing gap gracefully', () => {
    const flexData: NodeData = {
      display: 'flex',
      flexDirection: 'column',
      // gap is undefined
      padding: { top: 0, right: 0, bottom: 0, left: 0 },
      // Add preprocessed Figma layout fields
      figmaLayoutMode: 'VERTICAL',
      figmaPrimaryAxisSizingMode: 'AUTO',
      figmaCounterAxisSizingMode: 'AUTO',
      figmaLayoutWrap: 'NO_WRAP',
      figmaItemSpacing: 0,
      figmaCounterAxisSpacing: 0
    };

    const result = applyLayout(mockFrame as any, flexData);

    expect(result.layoutMode).toBe('VERTICAL');
    expect(result.itemSpacing).toBe(0); // Should default to 0
  });
});