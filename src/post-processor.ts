/// <reference types="@figma/plugin-typings" />

import { NodeData } from './types';

/**
 * Post-Processor - Command Execution Only
 * 
 * DESIGN PRINCIPLE: All post-processing operations are now handled by the command pattern.
 * This module exists only for backward compatibility during the migration period.
 * 
 * All actual post-processing logic has been moved to:
 * - SizingConstraintsCommand - Sizing constraint validation and deadlock resolution
 * - GridRowSizingCommand - Grid row sizing fixes for auto-fit patterns  
 * - FlexSizingCommand - Flex container sizing adjustments
 * - PositioningCommand - Absolute positioning application
 */

/**
 * Legacy post-processing function - kept for backward compatibility
 * All actual processing is now handled by commands during node creation
 * @param figmaNode - The root Figma node (unused)
 * @param originalData - The original JSON data (unused)
 */
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData): void {
  // All post-processing operations are now handled by the command pattern
  // This function is kept for backward compatibility but performs no operations
}





