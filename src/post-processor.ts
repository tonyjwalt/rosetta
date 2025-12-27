/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';

/**
 * Post-processes the created Figma nodes to fix layout issues
 * @param figmaNode - The root Figma node to process
 * @param originalData - The original JSON data for the node
 */
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData): void {
  fixFlexContainerSizing(figmaNode, originalData);
  applyAbsolutePositioning(figmaNode, originalData);
}

/**
 * Fixes flex container sizing issues by applying correct layout properties
 * after the entire tree is built
 */
function fixFlexContainerSizing(figmaNode: FrameNode, originalData: NodeData): void {
  // Check if this node is a flex container with auto width that should fill
  if (originalData.display === 'flex' && (originalData.widthCSS === 'auto' || !originalData.widthCSS)) {
    if (figmaNode.layoutMode === 'HORIZONTAL' || figmaNode.layoutMode === 'VERTICAL') {
      try {
        figmaNode.layoutSizingHorizontal = 'FILL';
      } catch (error) {
        // Fallback to older API if newer one fails
        figmaNode.layoutAlign = 'STRETCH';
      }
    }
  }
  
  // Check if this node is a grid container that should fill width
  if (originalData.display === 'grid') {
    if (figmaNode.layoutMode === 'GRID') {
      try {
        figmaNode.layoutSizingHorizontal = 'FILL';
      } catch (error) {
        // Fallback to older API if newer one fails
        figmaNode.layoutAlign = 'STRETCH';
      }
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
      
      // Apply CSS positioning constraints
      applyCSSPositioning(figmaNode, originalData, parent);
      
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
function applyCSSPositioning(figmaNode: FrameNode, data: NodeData, parent: any): void {
  // Determine constraint settings based on CSS positioning
  let horizontalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
  let verticalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
  
  // Handle top/bottom positioning using preserved CSS values
  if (data.cssTop !== undefined) {
    figmaNode.y = data.cssTop as number;
    verticalConstraint = 'MIN';
  } else if (data.cssBottom !== undefined) {
    // Position from bottom: parent height - element height - bottom offset
    const parentHeight = parent.height || 0;
    const elementHeight = figmaNode.height;
    figmaNode.y = parentHeight - elementHeight - (data.cssBottom as number);
    verticalConstraint = 'MAX';
  }
  
  // Handle left/right positioning using preserved CSS values
  if (data.cssLeft !== undefined) {
    figmaNode.x = data.cssLeft as number;
    horizontalConstraint = 'MIN';
  } else if (data.cssRight !== undefined) {
    // Position from right: parent width - element width - right offset
    const parentWidth = parent.width || 0;
    const elementWidth = figmaNode.width;
    figmaNode.x = parentWidth - elementWidth - (data.cssRight as number);
    horizontalConstraint = 'MAX';
  }
  
  // Set Figma constraints to match CSS positioning
  figmaNode.constraints = {
    horizontal: horizontalConstraint,
    vertical: verticalConstraint
  };
}