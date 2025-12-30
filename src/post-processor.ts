/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { errorReporter, safeExecute } from './error-handler';

/**
 * Post-Processor - Layout Fixes After Tree Construction
 * 
 * DESIGN PRINCIPLE: Handle layout relationships and constraints that require the full tree
 * 
 * This module is responsible for:
 * - Sizing constraint validation and deadlock resolution
 * - Grid row sizing fixes for auto-fit patterns
 * - Flex container sizing adjustments
 * - Absolute positioning application
 * - Layout constraint finalization
 */

// === MAIN FUNCTION ===

/**
 * Post-processes the created Figma nodes to fix layout issues
 * @param figmaNode - The root Figma node to process
 * @param originalData - The original JSON data for the node
 */
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData): void {
  validateConstraints(originalData);
  applyLayoutFixes(figmaNode, originalData);
  finalizePositioning(figmaNode, originalData);
}

// === LEVEL 1: PIPELINE ORCHESTRATION ===

function validateConstraints(originalData: NodeData): void {
  validateSizingConstraints(originalData);
}

function applyLayoutFixes(figmaNode: FrameNode, originalData: NodeData): void {
  safeExecute(
    () => fixFlexContainerSizing(figmaNode, originalData),
    'layout',
    'Fixing flex container sizing'
  );
  
  safeExecute(
    () => fixGridRowSizing(figmaNode, originalData),
    'layout',
    'Fixing grid row sizing'
  );
}

function finalizePositioning(figmaNode: FrameNode, originalData: NodeData): void {
  safeExecute(
    () => applyAbsolutePositioning(figmaNode, originalData),
    'layout', 
    'Applying absolute positioning'
  );
}

// === LEVEL 2: CORE IMPLEMENTATION ===

/**
 * Validates and fixes sizing constraints before node creation
 * @param node - The node data to validate
 * @param parent - The parent node data for context
 */
export function validateSizingConstraints(node: NodeData, parent?: NodeData): void {
  if (parent && shouldConvertFillToHug(node, parent)) {
    // Convert FILL to HUG to break deadlocks
    if (parent.figmaLayoutMode === 'VERTICAL' && 
        parent.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (node.figmaLayoutSizingVertical === 'FILL' || (node.figmaLayoutGrow && node.figmaLayoutGrow > 0))) {
      node.figmaLayoutSizingVertical = 'HUG';
      if (node.figmaLayoutGrow) {
        delete node.figmaLayoutGrow;
        delete node.figmaLayoutAlign;
      }
    }
    
    if (parent.figmaLayoutMode === 'HORIZONTAL' && 
        parent.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (node.figmaLayoutSizingHorizontal === 'FILL' || (node.figmaLayoutGrow && node.figmaLayoutGrow > 0))) {
      node.figmaLayoutSizingHorizontal = 'HUG';
      if (node.figmaLayoutGrow) {
        delete node.figmaLayoutGrow;
        delete node.figmaLayoutAlign;
      }
    }
    
    if (parent.figmaLayoutMode === 'GRID' &&
        parent.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (node.figmaLayoutSizingVertical === 'FILL' || (node.figmaLayoutGrow && node.figmaLayoutGrow > 0))) {
      node.figmaLayoutSizingVertical = 'HUG';
      if (node.figmaLayoutGrow) {
        delete node.figmaLayoutGrow;
        delete node.figmaLayoutAlign;
      }
    }
  }
  
  // Recursively validate children
  if (node.children) {
    node.children.forEach(child => validateSizingConstraints(child, node));
  }
}

/**
 * Determines if a FILL sizing should be converted to HUG
 */
function shouldConvertFillToHug(node: NodeData, parent: NodeData): boolean {
  // Don't convert if clipping/scrolling is intentional
  if (node.clipsContent || node.overflow === 'scroll') return false;
  
  // Don't convert if content can wrap
  if (node.flexWrap === 'wrap' || parent.figmaLayoutWrap === 'WRAP') return false;
  
  // Check for deadlock conditions based on actual layout properties
  const parentIsHugging = (
    (parent.figmaLayoutMode === 'VERTICAL' && parent.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parent.figmaLayoutMode === 'HORIZONTAL' && parent.figmaPrimaryAxisSizingMode === 'AUTO') ||
    (parent.figmaLayoutMode === 'GRID' && parent.figmaPrimaryAxisSizingMode === 'AUTO')
  );
  
  const childIsFilling = (
    (parent.figmaLayoutMode === 'VERTICAL' && (node.figmaLayoutSizingVertical === 'FILL' || !!(node.figmaLayoutGrow && node.figmaLayoutGrow > 0))) ||
    (parent.figmaLayoutMode === 'HORIZONTAL' && (node.figmaLayoutSizingHorizontal === 'FILL' || !!(node.figmaLayoutGrow && node.figmaLayoutGrow > 0))) ||
    (parent.figmaLayoutMode === 'GRID' && (node.figmaLayoutSizingVertical === 'FILL' || !!(node.figmaLayoutGrow && node.figmaLayoutGrow > 0)))
  );
  
  return parentIsHugging && childIsFilling;
}



/**
 * Fixes grid row sizing for auto-fit grids after the entire tree is built
 */
function fixGridRowSizing(figmaNode: FrameNode, originalData: NodeData): void {
  // Check if this node needs grid row fixing
  if (originalData.figmaGridAutoFit && originalData.children && figmaNode.layoutMode === 'GRID') {
    const childrenCount = originalData.children.length;
    const columnsCount = figmaNode.gridColumnSizes?.length || childrenCount;
    const rowsNeeded = Math.ceil(childrenCount / columnsCount);
    
    // Set grid row count first
    (figmaNode as any).gridRowCount = rowsNeeded;
    
    // Create HUG rows for the calculated number of rows
    const rowSizes: GridTrackSize[] = [];
    for (let i = 0; i < rowsNeeded; i++) {
      rowSizes.push({ type: 'HUG', value: 0 });
    }
    
    figmaNode.gridRowSizes = rowSizes;
  }
  
  // Recursively process children
  if (originalData.children && figmaNode.children) {
    for (let i = 0; i < originalData.children.length; i++) {
      const childFigmaNode = figmaNode.children[i] as FrameNode;
      const childData = originalData.children[i];
      if (childFigmaNode && childData) {
        fixGridRowSizing(childFigmaNode, childData);
      }
    }
  }
}

/**
 * Fixes flex container sizing issues by applying correct layout properties
 * after the entire tree is built
 */
function fixFlexContainerSizing(figmaNode: FrameNode, originalData: NodeData): void {
  // Check if this node is a flex container with auto width that should fill
  if (originalData.display === 'flex' && (originalData.widthCSS === 'auto' || !originalData.widthCSS)) {
    if (figmaNode.layoutMode === 'HORIZONTAL' || figmaNode.layoutMode === 'VERTICAL') {
      safeExecute(
        () => {
          figmaNode.layoutSizingHorizontal = 'FILL';
        },
        'layout',
        `Setting flex container sizing for ${originalData.name || 'unnamed node'}`
      ).then(() => {}, () => {
        // Fallback to older API if newer one fails
        figmaNode.layoutAlign = 'STRETCH';
      });
    }
  }
  
  // Check if this node is a grid container that should fill width
  if (originalData.display === 'grid') {
    if (figmaNode.layoutMode === 'GRID') {
      safeExecute(
        () => {
          figmaNode.layoutSizingHorizontal = 'FILL';
        },
        'layout',
        `Setting grid container sizing for ${originalData.name || 'unnamed node'}`
      ).then(() => {}, () => {
        // Fallback to older API if newer one fails
        figmaNode.layoutAlign = 'STRETCH';
      });
    }
  }
  
  // Recursively process children
  if (originalData.children && figmaNode.children) {
    for (let i = 0; i < originalData.children.length; i++) {
      const childFigmaNode = figmaNode.children[i] as FrameNode;
      const childData = originalData.children[i];
      if (childFigmaNode && childData) {
        fixFlexContainerSizing(childFigmaNode, childData);
      }
    }
  }
}

// === HELPER FUNCTIONS ===

/**
 * Applies absolute positioning after all nodes are created and layout modes are established
 */
function applyAbsolutePositioning(figmaNode: FrameNode | TextNode, originalData: NodeData): void {
  console.log(`🔍 Processing node: ${originalData.name || originalData.type}`, {
    isPositioned: originalData.isPositioned,
    positioningContext: originalData.positioningContext,
    hasText: !!originalData.text,
    nodeType: figmaNode.type,
    figmaNodeName: figmaNode.name
  });

  // Skip TEXT nodes - they can't be absolutely positioned in Figma
  if (figmaNode.type === 'TEXT') {
    console.log(`⚠️ Skipping TEXT node positioning: ${originalData.name || originalData.type}`);
    return;
  }

  // Handle absolute positioning for this node
  if (originalData.isPositioned && originalData.positioningContext === 'absolute') {
    console.log(`📍 Applying absolute positioning to: ${originalData.name || originalData.type}`);
    const parent = figmaNode.parent;
    
    if (parent && 'layoutMode' in parent) {
      // Ensure parent has a layout mode to support absolute positioning
      if (parent.layoutMode === 'NONE') {
        parent.layoutMode = 'VERTICAL';
      }
      
      // Now we can safely set absolute positioning
      figmaNode.layoutPositioning = 'ABSOLUTE';
      
      // Apply CSS positioning constraints and get constraint info
      const constraints = applyCSSPositioning(figmaNode, originalData, parent);
      
      // Apply absolute positioning sizing rules
      applyAbsolutePositioningSizing(figmaNode, constraints);
    }
  }
  
  // Recursively process children
  if (originalData.children && figmaNode.children) {
    console.log(`👶 Processing ${originalData.children.length} children of: ${originalData.name || originalData.type}`);
    for (let i = 0; i < originalData.children.length; i++) {
      const childFigmaNode = figmaNode.children[i] as FrameNode | TextNode;
      const childData = originalData.children[i];
      if (childFigmaNode && childData) {
        applyAbsolutePositioning(childFigmaNode, childData);
      }
    }
  }
}

/**
 * Applies CSS positioning constraints (top, right, bottom, left) to Figma nodes
 */
function applyCSSPositioning(figmaNode: FrameNode, data: NodeData, parent: any): {
  horizontal: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE';
  vertical: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE';
} {
  let horizontalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
  let verticalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
  
  // Handle top/bottom positioning - stretch if both are set
  if (data.cssTop !== undefined && data.cssBottom !== undefined) {
    figmaNode.y = data.cssTop as number;
    const parentHeight = parent.height || 0;
    figmaNode.resize(figmaNode.width, parentHeight - (data.cssTop as number) - (data.cssBottom as number));
    verticalConstraint = 'STRETCH';
  } else if (data.cssTop !== undefined) {
    figmaNode.y = data.cssTop as number;
    verticalConstraint = 'MIN';
  } else if (data.cssBottom !== undefined) {
    const parentHeight = parent.height || 0;
    figmaNode.y = parentHeight - figmaNode.height - (data.cssBottom as number);
    verticalConstraint = 'MAX';
  }
  
  // Handle left/right positioning - stretch if both are set
  if (data.cssLeft !== undefined && data.cssRight !== undefined) {
    figmaNode.x = data.cssLeft as number;
    const parentWidth = parent.width || 0;
    figmaNode.resize(parentWidth - (data.cssLeft as number) - (data.cssRight as number), figmaNode.height);
    horizontalConstraint = 'STRETCH';
  } else if (data.cssLeft !== undefined) {
    figmaNode.x = data.cssLeft as number;
    horizontalConstraint = 'MIN';
  } else if (data.cssRight !== undefined) {
    const parentWidth = parent.width || 0;
    figmaNode.x = parentWidth - figmaNode.width - (data.cssRight as number);
    horizontalConstraint = 'MAX';
  }
  
  figmaNode.constraints = {
    horizontal: horizontalConstraint,
    vertical: verticalConstraint
  };
  
  return { horizontal: horizontalConstraint, vertical: verticalConstraint };
}

/**
 * Applies sizing behavior for absolutely positioned elements
 */
function applyAbsolutePositioningSizing(
  figmaNode: FrameNode, 
  constraints: { horizontal: string; vertical: string }
): void {
  // Hug content unless constraints indicate stretching
  figmaNode.layoutSizingHorizontal = constraints.horizontal === 'STRETCH' || constraints.horizontal === 'SCALE' ? 'FIXED' : 'HUG';
  figmaNode.layoutSizingVertical = constraints.vertical === 'STRETCH' || constraints.vertical === 'SCALE' ? 'FIXED' : 'HUG';
}