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
      const flexDirection = node.flexDirection || 'row';
      const isVertical = flexDirection === 'column';
      const hasFlexGrow = node.flexGrow && node.flexGrow > 0;
      // Root node (no parent) should never use FILL sizing
      const hasAutoLayoutParent = node.parentDisplay && 
        ['block', 'flex', 'inline-block'].indexOf(node.parentDisplay) !== -1;
      
      if (isVertical) {
        // VERTICAL flex container: Primary = height, Counter = width
        return {
          layoutSizingVertical: hasFlexGrow ? undefined : 'HUG',
          layoutSizingHorizontal: hasAutoLayoutParent ? 'FILL' : 'HUG',
          layoutAlign: hasFlexGrow ? 'STRETCH' : undefined,
          layoutGrow: hasFlexGrow ? node.flexGrow : undefined
        };
      } else {
        // HORIZONTAL flex container: Primary = width, Counter = height  
        return {
          layoutSizingHorizontal: hasFlexGrow ? undefined : 'HUG',
          layoutSizingVertical: hasAutoLayoutParent ? 'FILL' : 'HUG',
          layoutAlign: hasFlexGrow ? 'STRETCH' : undefined,
          layoutGrow: hasFlexGrow ? node.flexGrow : undefined
        };
      }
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

  // GRID CHILD LAYOUT
  // CSS: child of display: grid parent
  // Behavior: Stretch to fill assigned grid area
  'grid-child': {
    layoutMode: 'NONE',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'FIXED',
    getSizing: (node: NodeData): FigmaLayoutSizing => ({
      layoutSizingVertical: 'HUG',
      layoutSizingHorizontal: undefined,
      layoutAlign: 'STRETCH',             // Fill grid cell
      layoutGrow: node.figmaGridLayoutGrow || 1
    })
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

// === RULE APPLICATION FUNCTIONS ===

/**
 * Get the layout rule for a given display type
 */
export function getLayoutRule(display: string, parentDisplay?: string): LayoutRule {
  // Special case: root node (no parent) gets root rules
  if (!parentDisplay) {
    return LAYOUT_RULES.root;
  }
  
  // Special case: grid children get different rules
  if (parentDisplay === 'grid') {
    return LAYOUT_RULES['grid-child'];
  }
  
  return LAYOUT_RULES[display] || LAYOUT_RULES.default;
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
  if (node.display === 'flex') {
    const flexDirection = node.flexDirection || 'row';
    layoutMode = flexDirection === 'column' ? 'VERTICAL' : 'HORIZONTAL';
  }
  
  // Calculate spacing
  const itemSpacing = (typeof node.gap === 'number') ? node.gap : 0;
  const counterAxisSpacing = rule.layoutWrap === 'WRAP' ? itemSpacing : 0;
  
  return {
    layoutMode,
    primaryAxisSizingMode: rule.primaryAxisSizingMode,
    counterAxisSizingMode: rule.counterAxisSizingMode,
    layoutWrap: rule.layoutWrap,
    itemSpacing,
    counterAxisSpacing,
    ...sizing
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
    'grid-child': 'Grid child: Stretch to fill assigned grid area',
    default: 'Default: Fixed sizing, no auto-layout'
  };
  
  const key = parentDisplay === 'grid' ? 'grid-child' : display;
  return descriptions[key] || descriptions.default;
}