/**
 * Layout Rules - CSS Display Type to Figma Layout Mapping
 * 
 * This file defines the complete set of rules for converting CSS display types
 * to Figma layout properties. Each display type has specific sizing behavior
 * that must be applied consistently.
 * 
 * DESIGN PRINCIPLE: All layout business logic is centralized here.
 * The preprocessor uses these rules, node-factory just applies the results.
 */

import type { NodeData } from '@rosetta/types';

// === LAYOUT SIZING TYPES ===

export interface FigmaLayoutSizing {
  figmaLayoutSizingVertical?: 'HUG' | 'FILL';
  figmaLayoutSizingHorizontal?: 'HUG' | 'FILL' | 'FIXED';
  figmaLayoutAlign?: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'INHERIT';
  figmaLayoutGrow?: number;
}

export interface LayoutRule {
  layoutMode: 'VERTICAL' | 'HORIZONTAL' | 'GRID' | 'NONE';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO' | 'FIXED';
  layoutWrap?: 'WRAP' | 'NO_WRAP';
  counterAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX';
  getSizing: (node: NodeData) => FigmaLayoutSizing;
}

// === DISPLAY TYPE RULES ===

export const LAYOUT_RULES: Record<string, LayoutRule> = {
  
  // ROOT NODE LAYOUT
  // CSS: root node (no parent)
  // Behavior: Use explicit dimensions, but can have auto-layout for children
  root: {
    layoutMode: 'VERTICAL', // Primary axis = height, Counter axis = width
    primaryAxisSizingMode: 'AUTO', // Height hugs to content
    counterAxisSizingMode: 'FIXED', // Width uses explicit value
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      figmaLayoutSizingVertical: undefined, // Root never uses layout sizing (not a child)
      figmaLayoutSizingHorizontal: undefined, // Root never uses layout sizing (not a child)
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  },

  // BLOCK LAYOUT
  // CSS: display: block
  // Behavior: Stack vertically, fill width, hug height
  block: {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      // Root node (no parent) should never use FILL sizing
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  // INLINE-BLOCK LAYOUT  
  // CSS: display: inline-block
  // Behavior: Flow horizontally, size to content
  'inline-block': {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'WRAP',
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      figmaLayoutSizingHorizontal: 'HUG',      // Size to content width
      figmaLayoutSizingVertical: 'HUG',        // Size to content height
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  },

  // FLEXBOX LAYOUT
  // CSS: display: flex
  // Behavior: Direction-aware with flex-grow support
  flex: {
    layoutMode: 'HORIZONTAL', // Will be overridden by flex-direction
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasFlexGrow = node.flexGrow && node.flexGrow > 0;
      // Root node (no parent) should never use FILL sizing
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
          figmaLayoutSizingVertical: hasFlexGrow ? undefined : 'HUG',           // Height: Hug content (unless flex-grow)
          figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : 'HUG',   // Width: Fill parent width
          figmaLayoutAlign: hasFlexGrow ? 'STRETCH' : undefined,
          figmaLayoutGrow: hasFlexGrow ? 1 : undefined  // Figma only supports 0 or 1
        };
    }
  },

  // INLINE LAYOUT
  // CSS: display: inline
  // Behavior: Flow horizontally, wrap, size to content
  // When sole child of a block parent, FILL to inherit text wrapping width
  inline: {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'WRAP',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      // Inline elements in a block parent need FILL to inherit wrapping width when:
      // 1. They're the sole child (original case), OR
      // 2. They contain multi-line text that needs to wrap within the parent's width.
      //    Without FILL, a HORIZONTAL HUG frame extends to full text width (no constraint).
      const isSoleChildOfBlock = node.parentDisplay === 'block' && node.parentChildCount === 1;
      const hasWrappingText = node.text && node.text.length > 40 && node.parentDisplay === 'block';
      const needsFill = isSoleChildOfBlock || hasWrappingText;
      return {
        figmaLayoutSizingHorizontal: needsFill ? 'FILL' : 'HUG',
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  // CSS GRID LAYOUT
  // CSS: display: grid
  // Behavior: Always stretch to fill grid cells
  grid: {
    layoutMode: 'GRID',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      // Root node (no parent) should never use FILL sizing
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutAlign: 'STRETCH',
        figmaLayoutGrow: undefined
      };
    }
  },

  // === NEW DISPLAY TYPES ===
  
  // TABLE LAYOUT
  table: {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  'table-cell': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'FIXED',
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      figmaLayoutSizingHorizontal: 'FIXED', // Explicit FIXED width from computed dimensions
      figmaLayoutSizingVertical: 'HUG',
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  },

  'table-row': {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    counterAxisAlignItems: 'MAX',  // Table cells align to bottom (baseline) by default
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['table', 'table-header-group', 'table-row-group', 'table-footer-group'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  // SMART FALLBACKS
  'list-item': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  'inline-table': {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    layoutWrap: 'WRAP',
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      figmaLayoutSizingHorizontal: 'HUG',
      figmaLayoutSizingVertical: 'HUG',
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  },

  'table-caption': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  'table-header-group': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  'table-footer-group': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },

  'table-row-group': {
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    getSizing: (node: NodeData): FigmaLayoutSizing => {
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block', 'inline'].indexOf(node.parentDisplay) !== -1;
      
      return {
        figmaLayoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        figmaLayoutSizingVertical: 'HUG',
        figmaLayoutAlign: undefined,
        figmaLayoutGrow: undefined
      };
    }
  },



  // DEFAULT/FALLBACK LAYOUT
  // CSS: any other display value
  // Behavior: Fixed sizing, no auto-layout
  default: {
    layoutMode: 'NONE',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'FIXED',
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      figmaLayoutSizingVertical: undefined,
      figmaLayoutSizingHorizontal: undefined,
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  }
};

// === CSS SIZING OVERRIDES ===

/**
 * Apply CSS sizing value overrides to display-based sizing
 */
function applyCSSizingOverrides(sizing: FigmaLayoutSizing, node: NodeData): FigmaLayoutSizing {
  const result = { ...sizing };
  
  // Override horizontal sizing based on widthCSS
  if (node.widthCSS && node.widthCSS !== 'auto') {
    if (node.widthCSS === 'fit-content' || node.widthCSS === 'max-content' || node.widthCSS === 'min-content') {
      result.figmaLayoutSizingHorizontal = 'HUG';
    } else if (node.widthCSS === '100%') {
      result.figmaLayoutSizingHorizontal = 'FILL';
    } else {
      // Everything else: numeric values (150px, 10rem, 50%, calc(), etc.)
      result.figmaLayoutSizingHorizontal = undefined; // Use FIXED sizing
    }
  }
  
  // Override vertical sizing based on heightCSS
  if (node.heightCSS && node.heightCSS !== 'auto') {
    if (node.heightCSS === 'fit-content' || node.heightCSS === 'max-content' || node.heightCSS === 'min-content') {
      result.figmaLayoutSizingVertical = 'HUG';
    } else if (node.heightCSS === '100%') {
      result.figmaLayoutSizingVertical = 'FILL';
    } else {
      // Everything else: numeric values (150px, 10rem, 50%, calc(), etc.)
      result.figmaLayoutSizingVertical = undefined; // Use FIXED sizing
    }
  }
  
  return result;
}

// === RULE APPLICATION FUNCTIONS ===

/**
 * Get the layout rule for a given display type
 */
export function getLayoutRule(display: string, parentDisplay?: string, nodeId?: string): LayoutRule {
  // Check if display type is supported (do this first for all cases)
  if (display && !LAYOUT_RULES[display]) {
    // Log unknown display type with element context
    const elementInfo = nodeId ? ` (element: ${nodeId})` : '';
    console.warn(`Unsupported display type: ${display}${elementInfo}`);
  }
  
  // Special case: root node (no parent) with specific display types
  // For testing and single-node scenarios, we want to respect the display type
  if (!parentDisplay) {
    // If it's a specific display type, use that rule but with root sizing behavior
    if (display && LAYOUT_RULES[display]) {
      const displayRule = LAYOUT_RULES[display];
      return {
        ...displayRule,
        // Override sizing to behave like root (no parent sizing)
        getSizing: (node: NodeData): FigmaLayoutSizing => ({
          figmaLayoutSizingVertical: undefined, // Root never uses layout sizing
          figmaLayoutSizingHorizontal: undefined, // Root never uses layout sizing
          figmaLayoutAlign: undefined,
          figmaLayoutGrow: undefined
        })
      };
    }
    // Fallback to root rule for unknown display types
    return LAYOUT_RULES.root;
  }
  
  return LAYOUT_RULES[display] || LAYOUT_RULES.default;
}

/**
 * Apply parent context sizing overrides (flex children, grid children)
 */
function applyParentContextSizing(sizing: FigmaLayoutSizing, node: NodeData): FigmaLayoutSizing {
  const result = { ...sizing };
  

  
  // Flex child sizing overrides
  if (node.parentDisplay === 'flex') {
    const parentFlexDirection = node.parentFlexDirection || 'row';
    const hasFlexGrow = node.flexGrow && node.flexGrow > 0;
    const parentAlignItems = node.parentAlignItems || 'stretch';
    const isStretching = parentAlignItems === 'stretch' || parentAlignItems === 'normal';
    
    // Note: align-self is handled by the alignment wrapper optimization pass,
    // not here. This function only handles the parent's default alignment behavior.
    
    // Determine if child is pinned at its minimum width (minWidth === computed width)
    // In CSS, this means the flex item can't grow past its minimum — use FIXED in Figma
    const nodeMinWidth = typeof node.minWidth === 'number' ? node.minWidth : null;
    const nodeWidth = typeof node.width === 'number' ? node.width : null;
    const isPinnedAtMinWidth = nodeMinWidth !== null && nodeWidth !== null && nodeMinWidth === nodeWidth;
    
    // Parse flexBasis px value for minWidth constraint
    const flexBasisPx = node.flexBasis && typeof node.flexBasis === 'string' && node.flexBasis.endsWith('px')
      ? parseFloat(node.flexBasis)
      : null;

    
    if (parentFlexDirection === 'column') {
      // Parent is VERTICAL: Main axis = height, Cross axis = width
      // When flex-grow is active, use FILL on primary axis (Figma requires FILL for layoutGrow)
      result.figmaLayoutSizingVertical = hasFlexGrow ? 'FILL' : 'HUG';
      result.figmaLayoutSizingHorizontal = isStretching ? 'FILL' : 'HUG'; // Cross axis: stretch by default
      result.figmaLayoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;
      result.figmaLayoutGrow = hasFlexGrow ? 1 : undefined;  // Figma only supports 0 or 1

    } else {
      // Parent is HORIZONTAL: Main axis = width, Cross axis = height
      if (hasFlexGrow && isPinnedAtMinWidth) {
        // Child is at its minimum constraint (minWidth === width) — use FIXED sizing
        // This preserves the exact rendered width in Figma (e.g., sidebar at min-width: 300px)
        result.figmaLayoutSizingHorizontal = 'FIXED';
        result.figmaLayoutGrow = undefined;
      } else if (hasFlexGrow) {
        // When flex-grow is active, use FILL on primary axis (Figma requires FILL for layoutGrow)
        result.figmaLayoutSizingHorizontal = 'FILL';
        result.figmaLayoutGrow = 1;  // Figma only supports 0 or 1
      } else if (!hasFlexGrow && nodeWidth && node.widthCSS === 'auto' && node.display !== 'inline' && node.display !== 'inline-block') {
        // Non-growing flex child with auto width.
        // Default to FILL to avoid HUG/FILL deadlock with text containers.
        // BUT: use HUG when a sibling is growing (it absorbs remaining space)
        // or when parent distributes/centers children (needs content-sized items).
        const parentDistributes = node.parentJustifyContent &&
          ['center', 'flex-end', 'space-between', 'space-around', 'space-evenly'].includes(node.parentJustifyContent);
        
        if (node.siblingHasFlexGrow || parentDistributes) {
          // Sibling takes remaining space, or parent distributes — this child should be content-sized
          result.figmaLayoutSizingHorizontal = 'HUG';
        } else {
          result.figmaLayoutSizingHorizontal = 'FILL';
        }
        result.figmaLayoutGrow = undefined;
      } else {
        // Inline elements or elements without computed width — HUG to content
        result.figmaLayoutSizingHorizontal = 'HUG';
        result.figmaLayoutGrow = undefined;
      }
      
      // Set minWidth from flexBasis (px) for FILL children — gives Figma the flex minimum
      if (hasFlexGrow && flexBasisPx && flexBasisPx > 0 && result.figmaLayoutSizingHorizontal === 'FILL') {
        node.figmaMinWidth = flexBasisPx;
      }
      
      result.figmaLayoutSizingVertical = parentAlignItems === 'stretch' ? undefined : 'HUG'; // Cross axis: stretch by default
      result.figmaLayoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;

    }
  }
  
  // Grid child sizing overrides
  if (node.parentDisplay === 'grid') {
    result.figmaLayoutSizingVertical = 'HUG';
    result.figmaLayoutSizingHorizontal = 'FILL';
    result.figmaLayoutAlign = 'STRETCH';             // Fill grid cell
    result.figmaLayoutGrow = node.figmaGridLayoutGrow || 1;
  }
  
  return result;
}

/**
 * Map CSS align-self value to Figma layoutAlign
 */
function mapAlignSelfToFigma(alignSelf: string): 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' {
  switch (alignSelf) {
    case 'flex-start':
    case 'start':
      return 'MIN';
    case 'flex-end':
    case 'end':
      return 'MAX';
    case 'center':
      return 'CENTER';
    case 'stretch':
      return 'STRETCH';
    default:
      return 'STRETCH';
  }
}

/**
 * Calculate complete Figma layout configuration for a node
 */
export function calculateLayoutConfig(node: NodeData): {
  layoutMode: 'VERTICAL' | 'HORIZONTAL' | 'GRID' | 'NONE';
  primaryAxisSizingMode: 'AUTO' | 'FIXED';
  counterAxisSizingMode: 'AUTO' | 'FIXED';
  layoutWrap?: 'WRAP' | 'NO_WRAP';
  counterAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX';
  itemSpacing: number;
  counterAxisSpacing: number;
  figmaLayoutSizingVertical?: 'HUG' | 'FILL';
  figmaLayoutSizingHorizontal?: 'HUG' | 'FILL' | 'FIXED';
  figmaLayoutAlign?: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'INHERIT';
  figmaLayoutGrow?: number;
} {
  

  
  const rule = getLayoutRule(node.display || 'block', node.parentDisplay, node.nodeId);
  const sizing = rule.getSizing(node);
  

  
  // Override layoutMode for flex direction
  let layoutMode = rule.layoutMode;
  let layoutWrap = rule.layoutWrap;
  if (node.display === 'flex') {
    const flexDirection = node.flexDirection || 'row';
    layoutMode = flexDirection === 'column' ? 'VERTICAL' : 'HORIZONTAL';
    
    // Handle flexWrap
    if (node.flexWrap === 'wrap') {
      layoutWrap = 'WRAP';
    }
  }
  
  // Calculate spacing
  const itemSpacing = (typeof node.gap === 'number') ? node.gap : 0;
  const counterAxisSpacing = layoutWrap === 'WRAP' ? itemSpacing : 0;
  
  // Apply parent context sizing overrides (flex children, grid children)
  const contextSizing = applyParentContextSizing(sizing, node);
  

  
  // Apply CSS sizing value overrides
  const finalSizing = applyCSSizingOverrides(contextSizing, node);
  

  
  // Override axis sizing modes based on explicit CSS dimensions
  let primaryAxisSizingMode = rule.primaryAxisSizingMode;
  let counterAxisSizingMode = rule.counterAxisSizingMode;
  
  if (layoutMode === 'VERTICAL') {
    // Primary = height, Counter = width
    if (finalSizing.figmaLayoutSizingVertical === undefined) primaryAxisSizingMode = 'FIXED';
    if (finalSizing.figmaLayoutSizingHorizontal === undefined) counterAxisSizingMode = 'FIXED';
  } else if (layoutMode === 'HORIZONTAL') {
    // Primary = width, Counter = height
    if (finalSizing.figmaLayoutSizingHorizontal === undefined) primaryAxisSizingMode = 'FIXED';
    if (finalSizing.figmaLayoutSizingVertical === undefined) counterAxisSizingMode = 'FIXED';
  }
  
  return {
    layoutMode,
    primaryAxisSizingMode,
    counterAxisSizingMode,
    layoutWrap,
    counterAxisAlignItems: rule.counterAxisAlignItems,
    itemSpacing,
    counterAxisSpacing,
    ...finalSizing
  };
}

// === VALIDATION HELPERS ===

/**
 * Validate that layout configuration is consistent
 */
export function validateLayoutConfig(config: ReturnType<typeof calculateLayoutConfig>): boolean {
  // Can't have both layoutAlign and layoutSizing* set
  if (config.figmaLayoutAlign === 'STRETCH') {
    if (config.figmaLayoutSizingVertical || config.figmaLayoutSizingHorizontal) {
      console.warn('Layout conflict: figmaLayoutAlign=STRETCH conflicts with figmaLayoutSizing*');
      return false;
    }
  }
  
  // layoutGrow requires parent to be flex or grid
  if (config.figmaLayoutGrow && config.figmaLayoutGrow > 0) {
    // This will be validated at runtime when parent context is available
  }
  
  return true;
}

// === DEBUGGING HELPERS ===

/**
 * Get human-readable description of layout behavior
 */
export function describeLayout(display: string, parentDisplay?: string): string {
  const rule = getLayoutRule(display, parentDisplay);
  
  const descriptions: Record<string, string> = {
    block: 'Block: Stack vertically, fill width, hug height',
    inline: 'Inline: Flow horizontally, wrap, size to content',
    'inline-block': 'Inline-block: Flow horizontally, size to content',
    flex: 'Flex: Direction-aware with flex-grow support',
    grid: 'Grid: Stretch to fill grid cells',
    default: 'Default: Fixed sizing, no auto-layout'
  };
  
  const key = display;
  return descriptions[key] || descriptions.default;
}