/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';

/**
 * Command for applying absolute positioning to nodes
 * 
 * This command captures the exact Figma node and data references during creation,
 * eliminating the traversal bugs that occur with array indexing in post-processing.
 */
export class PositioningCommand implements Command {
  readonly id: string;
  readonly type = CommandType.POSITIONING;
  readonly priority = CommandPriority.POSITIONING;
  readonly dependencies = [CommandType.SIZING_CONSTRAINTS, CommandType.GRID_ROW_SIZING, CommandType.FLEX_SIZING] as const; // Depends on all layout commands

  constructor(
    private figmaNode: FrameNode,
    private nodeData: NodeData
  ) {
    this.id = generateCommandId(this.type);
  }

  canExecute(): boolean {
    // Only execute if node should be positioned
    return !!(this.nodeData.isPositioned && this.nodeData.positioningContext === 'absolute');
  }

  async execute(): Promise<void> {
    const parent = this.figmaNode.parent;
    
    if (!parent || !('layoutMode' in parent)) {
      return;
    }
    
    // Ensure parent has a layout mode to support absolute positioning
    if (parent.layoutMode === 'NONE') {
      parent.layoutMode = 'VERTICAL';
    }
    
    // Set absolute positioning
    this.figmaNode.layoutPositioning = 'ABSOLUTE';
    
    // Apply CSS positioning constraints
    const constraints = this.applyCSSPositioning(parent);
    
    // Apply absolute positioning sizing rules
    this.applyAbsolutePositioningSizing(constraints);
  }

  getDescription(): string {
    return `Apply absolute positioning to ${this.nodeData.name || this.nodeData.text || 'unnamed node'}`;
  }

  /**
   * Applies CSS positioning constraints (top, right, bottom, left) to Figma nodes
   */
  private applyCSSPositioning(parent: any): {
    horizontal: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE';
    vertical: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE';
  } {
    let horizontalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
    let verticalConstraint: 'MIN' | 'CENTER' | 'MAX' | 'STRETCH' | 'SCALE' = 'MIN';
    
    // Handle top/bottom positioning - stretch if both are set
    if (this.nodeData.cssTop !== undefined && this.nodeData.cssBottom !== undefined) {
      this.figmaNode.y = this.nodeData.cssTop as number;
      const parentHeight = parent.height || 0;
      this.figmaNode.resize(this.figmaNode.width, parentHeight - (this.nodeData.cssTop as number) - (this.nodeData.cssBottom as number));
      verticalConstraint = 'STRETCH';
    } else if (this.nodeData.cssTop !== undefined) {
      this.figmaNode.y = this.nodeData.cssTop as number;
      verticalConstraint = 'MIN';
    } else if (this.nodeData.cssBottom !== undefined) {
      const parentHeight = parent.height || 0;
      this.figmaNode.y = parentHeight - this.figmaNode.height - (this.nodeData.cssBottom as number);
      verticalConstraint = 'MAX';
    }
    
    // Handle left/right positioning - stretch if both are set
    if (this.nodeData.cssLeft !== undefined && this.nodeData.cssRight !== undefined) {
      this.figmaNode.x = this.nodeData.cssLeft as number;
      const parentWidth = parent.width || 0;
      this.figmaNode.resize(parentWidth - (this.nodeData.cssLeft as number) - (this.nodeData.cssRight as number), this.figmaNode.height);
      horizontalConstraint = 'STRETCH';
    } else if (this.nodeData.cssLeft !== undefined) {
      this.figmaNode.x = this.nodeData.cssLeft as number;
      horizontalConstraint = 'MIN';
    } else if (this.nodeData.cssRight !== undefined) {
      const parentWidth = parent.width || 0;
      this.figmaNode.x = parentWidth - this.figmaNode.width - (this.nodeData.cssRight as number);
      horizontalConstraint = 'MAX';
    }
    
    this.figmaNode.constraints = {
      horizontal: horizontalConstraint,
      vertical: verticalConstraint
    };
    
    return { horizontal: horizontalConstraint, vertical: verticalConstraint };
  }

  /**
   * Applies sizing behavior for absolutely positioned elements
   */
  private applyAbsolutePositioningSizing(
    constraints: { horizontal: string; vertical: string }
  ): void {
    const isContentBased = (value: string | undefined) => 
      !value || value === 'auto' || value === 'fit-content' || 
      value === 'max-content' || value === 'min-content';

    this.figmaNode.layoutSizingHorizontal = 
      isContentBased(this.nodeData.widthCSS) ? 'HUG' : 'FIXED';
      
    this.figmaNode.layoutSizingVertical = 
      isContentBased(this.nodeData.heightCSS) ? 'HUG' : 'FIXED';
  }
}