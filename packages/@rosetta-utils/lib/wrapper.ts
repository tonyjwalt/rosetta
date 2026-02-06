/**
 * @fileoverview Neutral wrapper utilities for root node handling
 * @module @rosetta/utils/wrapper
 */

import type { NodeData } from '@rosetta/types';

/** Checks if a root node needs a neutral wrapper container */
export function needsNeutralWrapper(node: NodeData): boolean {
  return hasLayoutContext(node) || 
         hasPositioningContext(node) ||
         hasComplexStyling(node);
}

/** Checks if node has layout context that should be preserved */
export function hasLayoutContext(node: NodeData): boolean {
  return node.display === 'flex' || 
         node.display === 'grid' ||
         node.display === 'inline-flex' ||
         node.display === 'inline-grid';
}

/** Checks if node has positioning context that should be preserved */
export function hasPositioningContext(node: NodeData): boolean {
  return node.position === 'absolute' ||
         node.position === 'fixed' ||
         node.position === 'sticky';
}

/** Checks if node has complex styling that should be preserved */
export function hasComplexStyling(node: NodeData): boolean {
  return !!(node.transform) || 
         (typeof node.zIndex === 'number' && node.zIndex > 0) ||
         (node.overflow !== undefined && node.overflow !== 'visible');
}

/** Creates a neutral wrapper container for the original data */
export function createNeutralWrapper(originalData: NodeData): NodeData {
  const wrapperPosition = hasPositioningContext(originalData) ? 'relative' : 'static';
  
  const childData = {
    ...originalData,
    x: 0,
    y: 0
  };
  
  return {
    nodeId: 'neutral-root-container',
    display: 'block',
    position: wrapperPosition,
    isNeutralWrapper: wrapperPosition === 'relative',
    x: originalData.x || 0,
    y: originalData.y || 0,
    width: originalData.width || 'auto',
    height: originalData.height || 'auto',
    backgroundColor: 'transparent',
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    borderWidth: 0,
    overflow: originalData.overflow,
    clipsContent: originalData.overflow === 'hidden',
    children: [childData]
  } as NodeData;
}
