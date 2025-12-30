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

import { NodeData } from './types';

// === LAYOUT SIZING TYPES ===

export interface FigmaLayoutSizing {
  layoutSizingVertical?: 'HUG' | 'FILL';
  layoutSizingHorizontal?: 'HUG' | 'FILL';
  layoutAlign?: 'STRETCH';
  layoutGrow?: number;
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
      layoutSizingVertical: undefined, // Root never uses layout sizing (not a child)
      layoutSizingHorizontal: undefined, // Root never uses layout sizing (not a child)
      layoutAlign: undefined,
      layoutGrow: undefined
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
        ['block', 'flex', 'inline-block'].indexOf(node.parentDisplay) !== -1;
      
      return {
        layoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        layoutSizingVertical: 'HUG',
        layoutAlign: undefined,
        layoutGrow: undefined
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
      layoutSizingHorizontal: 'HUG',      // Size to content width
      layoutSizingVertical: 'HUG',        // Size to content height
      layoutAlign: undefined,
      layoutGrow: undefined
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
        ['block', 'flex', 'inline-block'].indexOf(node.parentDisplay) !== -1;
      
      return {
          layoutSizingVertical: hasFlexGrow ? undefined : 'HUG',           // Height: Hug content (unless flex-grow)
          layoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : 'HUG',   // Width: Fill parent width
          layoutAlign: hasFlexGrow ? 'STRETCH' : undefined,
          layoutGrow: hasFlexGrow ? node.flexGrow : undefined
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
        ['block', 'flex', 'inline-block'].indexOf(node.parentDisplay) !== -1;
      
      return {
        layoutSizingVertical: 'HUG',
        layoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : undefined,
        layoutAlign: 'STRETCH',
        layoutGrow: node.figmaGridLayoutGrow || 1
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
      layoutSizingVertical: undefined,
      layoutSizingHorizontal: undefined,
      layoutAlign: undefined,
      layoutGrow: undefined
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
      result.layoutSizingHorizontal = 'HUG';
    } else if (node.widthCSS === '100%') {
      result.layoutSizingHorizontal = 'FILL';
    } else {
      // Everything else: numeric values (150px, 10rem, 50%, calc(), etc.)
      result.layoutSizingHorizontal = undefined; // Use FIXED sizing
    }
  }
  
  // Override vertical sizing based on heightCSS
  if (node.heightCSS && node.heightCSS !== 'auto') {
    if (node.heightCSS === 'fit-content' || node.heightCSS === 'max-content' || node.heightCSS === 'min-content') {
      result.layoutSizingVertical = 'HUG';
    } else if (node.heightCSS === '100%') {
      result.layoutSizingVertical = 'FILL';
    } else {
      // Everything else: numeric values (150px, 10rem, 50%, calc(), etc.)
      result.layoutSizingVertical = undefined; // Use FIXED sizing
    }
  }
  
  return result;
}

// === RULE APPLICATION FUNCTIONS ===

/**
 * Get the layout rule for a given display type
 */
export function getLayoutRule(display: string, parentDisplay?: string): LayoutRule {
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
          layoutSizingVertical: undefined, // Root never uses layout sizing
          layoutSizingHorizontal: undefined, // Root never uses layout sizing
          layoutAlign: undefined,
          layoutGrow: undefined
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
    
    if (parentFlexDirection === 'column') {
      // Parent is VERTICAL: Main axis = height, Cross axis = width
      result.layoutSizingVertical = hasFlexGrow ? undefined : 'HUG';  // Main axis: HUG unless flex-grow
      result.layoutSizingHorizontal = isStretching ? undefined : 'HUG'; // Cross axis: stretch by default
      result.layoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;
      result.layoutGrow = hasFlexGrow ? node.flexGrow : undefined;
    } else {
      // Parent is HORIZONTAL: Main axis = width, Cross axis = height
      result.layoutSizingHorizontal = hasFlexGrow ? undefined : 'HUG';  // Main axis: HUG unless flex-grow
      result.layoutSizingVertical = parentAlignItems === 'stretch' ? undefined : 'HUG'; // Cross axis: stretch by default
      result.layoutAlign = parentAlignItems === 'stretch' ? 'STRETCH' : undefined;
      result.layoutGrow = hasFlexGrow ? node.flexGrow : undefined;
    }
  }
  
  // Grid child sizing overrides
  if (node.parentDisplay === 'grid') {
    result.layoutSizingVertical = 'HUG';
    result.layoutSizingHorizontal = 'FILL';
    result.layoutAlign = 'STRETCH';             // Fill grid cell
    result.layoutGrow = node.figmaGridLayoutGrow || 1;
  }
  
  return result;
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
  layoutSizingVertical?: 'HUG' | 'FILL';
  layoutSizingHorizontal?: 'HUG' | 'FILL';
  layoutAlign?: 'STRETCH';
  layoutGrow?: number;
} {
  
  const rule = getLayoutRule(node.display || 'block', node.parentDisplay);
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
    if (finalSizing.layoutSizingVertical === undefined) primaryAxisSizingMode = 'FIXED';
    if (finalSizing.layoutSizingHorizontal === undefined) counterAxisSizingMode = 'FIXED';
  } else if (layoutMode === 'HORIZONTAL') {
    // Primary = width, Counter = height
    if (finalSizing.layoutSizingHorizontal === undefined) primaryAxisSizingMode = 'FIXED';
    if (finalSizing.layoutSizingVertical === undefined) counterAxisSizingMode = 'FIXED';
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
  if (config.layoutAlign === 'STRETCH') {
    if (config.layoutSizingVertical || config.layoutSizingHorizontal) {
      console.warn('Layout conflict: layoutAlign=STRETCH conflicts with layoutSizing*');
      return false;
    }
  }
  
  // layoutGrow requires parent to be flex or grid
  if (config.layoutGrow && config.layoutGrow > 0) {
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
    'inline-block': 'Inline-block: Flow horizontally, size to content',
    flex: 'Flex: Direction-aware with flex-grow support',
    grid: 'Grid: Stretch to fill grid cells',
    default: 'Default: Fixed sizing, no auto-layout'
  };
  
  const key = display;
  return descriptions[key] || descriptions.default;
}