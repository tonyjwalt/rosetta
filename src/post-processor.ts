/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';
import { errorReporter, safeExecute } from './error-handler';

/**
 * Post-processes the created Figma nodes to fix layout issues
 * @param figmaNode - The root Figma node to process
 * @param originalData - The original JSON data for the node
 */
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData): void {
  safeExecute(
    () => fixFlexContainerSizing(figmaNode, originalData),
    'layout',
    'Fixing flex container sizing'
  );
  
  safeExecute(
    () => applyAbsolutePositioning(figmaNode, originalData),
    'layout', 
    'Applying absolute positioning'
  );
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

/**
 * Applies absolute positioning after all nodes are created and layout modes are established
 */
function applyAbsolutePositioning(figmaNode: FrameNode, originalData: NodeData): void {
  // Handle absolute positioning for this node
  if (originalData.isPositioned && originalData.positioningContext === 'absolute') {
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
      
      console.log(`Applied absolute positioning in post-processor for ${originalData.name || originalData.type}`);
    }
  }
  
  // Recursively process children
  if (originalData.children && figmaNode.children) {
    for (let i = 0; i < originalData.children.length; i++) {
      const childFigmaNode = figmaNode.children[i] as FrameNode;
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