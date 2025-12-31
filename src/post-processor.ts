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
  // Positioning is now handled by PositioningCommand during command execution
  // This function is kept for backward compatibility but does nothing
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





