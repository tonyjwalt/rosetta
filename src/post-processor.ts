/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';

/**
 * Post-processes the created Figma nodes to fix layout issues
 * @param figmaNode - The root Figma node to process
 * @param originalData - The original JSON data for the node
 */
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData): void {
  fixFlexContainerSizing(figmaNode, originalData);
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
        console.log('Post-processing: Fixed flex container sizing (newer API) for', originalData.type);
      } catch (error) {
        // Fallback to older API if newer one fails
        figmaNode.layoutAlign = 'STRETCH';
        console.log('Post-processing: Fixed flex container sizing (older API) for', originalData.type);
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