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
          figmaLayoutGrow: hasFlexGrow ? node.flexGrow : undefined
        };
    }
  },

  // INLINE LAYOUT
  // CSS: display: inline
  // Behavior: Flow horizontally, wrap, size to content
  inline: {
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
      figmaLayoutSizingHorizontal: undefined, // FIXED width from computed dimensions
      figmaLayoutSizingVertical: 'HUG',
      figmaLayoutAlign: undefined,
      figmaLayoutGrow: undefined
    })
  },

  'table-row': {
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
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
    

    
    if (parentFlexDirection === 'column') {
      // Parent is VERTICAL: Main axis = height, Cross axis = width
      result.figmaLayoutSizingVertical = 'HUG';  // Always HUG for content-driven sizing
      result.figmaLayoutSizingHorizontal = isStretching ? 'FILL' : 'HUG'; // Cross axis: stretch by default
      result.figmaLayoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;
      result.figmaLayoutGrow = hasFlexGrow ? node.flexGrow : undefined;  // Use layoutGrow for flex-grow

    } else {
      // Parent is HORIZONTAL: Main axis = width, Cross axis = height
      result.figmaLayoutSizingHorizontal = 'HUG';  // Always HUG for content-driven sizing
      result.figmaLayoutSizingVertical = parentAlignItems === 'stretch' ? undefined : 'HUG'; // Cross axis: stretch by default
      result.figmaLayoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;
      result.figmaLayoutGrow = hasFlexGrow ? node.flexGrow : undefined;  // Use layoutGrow for flex-grow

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