/// <reference types="@figma/plugin-typings" />

import { Command, CommandPriority, CommandType, generateCommandId } from './index';
import { NodeData } from '../types';

/**
 * Command for validating and fixing sizing constraints
 * 
 * This command captures the exact Figma node and data references during creation,
 * eliminating the traversal bugs that occur with array indexing in post-processing.
 * 
 * Handles sizing constraint deadlocks where HUG parents have FILL children,
 * creating circular dependencies (no space to fill).
 */
export class SizingConstraintsCommand implements Command {
  readonly id: string;
  readonly type = CommandType.SIZING_CONSTRAINTS;
  readonly priority = CommandPriority.SIZING_CONSTRAINTS;
  readonly dependencies = [] as const; // No dependencies - runs first

  constructor(
    private figmaNode: FrameNode,
    private nodeData: NodeData,
    private parentData?: NodeData
  ) {
    this.id = generateCommandId(this.type);
  }

  canExecute(): boolean {
    // DISABLED: Smart Initial Sizing approach eliminates the need for this command
    // We now use HUG + layoutGrow from the start instead of FILL + post-processing fixes
    return false;
    
    // OLD LOGIC (disabled):
    // Only execute if we have parent context and potential conflicts
    const shouldExecute = !!(this.parentData && this.shouldConvertFillToHug());
    
    // Debug logging for node-33
    if (this.nodeData.nodeId === 'node-33') {
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: canExecute=${shouldExecute}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: parentData exists=${!!this.parentData}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: shouldConvertFillToHug=${this.shouldConvertFillToHug()}`);
    }
    
    return shouldExecute;
  }

  execute(): void {
    if (!this.parentData) return;

    // Convert FILL to HUG to break deadlocks
    if (this.parentData.figmaLayoutMode === 'VERTICAL' && 
        this.parentData.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (this.nodeData.figmaLayoutSizingVertical === 'FILL' || (this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0))) {
      
      this.nodeData.figmaLayoutSizingVertical = 'HUG';
      this.figmaNode.layoutSizingVertical = 'HUG';
      
      if (this.nodeData.figmaLayoutGrow) {
        delete this.nodeData.figmaLayoutGrow;
        delete this.nodeData.figmaLayoutAlign;
        // Remove layout grow from Figma node if it exists
        if ('layoutGrow' in this.figmaNode) {
          (this.figmaNode as any).layoutGrow = 0;
        }
        if ('layoutAlign' in this.figmaNode) {
          (this.figmaNode as any).layoutAlign = 'INHERIT';
        }
      }
    }
    
    if (this.parentData.figmaLayoutMode === 'HORIZONTAL' && 
        this.parentData.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (this.nodeData.figmaLayoutSizingHorizontal === 'FILL' || (this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0))) {
      
      this.nodeData.figmaLayoutSizingHorizontal = 'HUG';
      this.figmaNode.layoutSizingHorizontal = 'HUG';
      
      if (this.nodeData.figmaLayoutGrow) {
        delete this.nodeData.figmaLayoutGrow;
        delete this.nodeData.figmaLayoutAlign;
        // Remove layout grow from Figma node if it exists
        if ('layoutGrow' in this.figmaNode) {
          (this.figmaNode as any).layoutGrow = 0;
        }
        if ('layoutAlign' in this.figmaNode) {
          (this.figmaNode as any).layoutAlign = 'INHERIT';
        }
      }
    }
    
    if (this.parentData.figmaLayoutMode === 'GRID' &&
        this.parentData.figmaPrimaryAxisSizingMode === 'AUTO' &&
        (this.nodeData.figmaLayoutSizingVertical === 'FILL' || (this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0))) {
      
      this.nodeData.figmaLayoutSizingVertical = 'HUG';
      this.figmaNode.layoutSizingVertical = 'HUG';
      
      if (this.nodeData.figmaLayoutGrow) {
        delete this.nodeData.figmaLayoutGrow;
        delete this.nodeData.figmaLayoutAlign;
        // Remove layout grow from Figma node if it exists
        if ('layoutGrow' in this.figmaNode) {
          (this.figmaNode as any).layoutGrow = 0;
        }
        if ('layoutAlign' in this.figmaNode) {
          (this.figmaNode as any).layoutAlign = 'INHERIT';
        }
      }
    }
  }

  getDescription(): string {
    return `Validate sizing constraints for ${this.nodeData.name || this.nodeData.text || 'unnamed node'}`;
  }

  /**
   * Determines if a FILL sizing should be converted to HUG
   */
  private shouldConvertFillToHug(): boolean {
    if (!this.parentData) return false;

    // Debug logging for node-33
    if (this.nodeData.nodeId === 'node-33') {
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: checking shouldConvertFillToHug`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: clipsContent=${this.nodeData.clipsContent}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: overflow=${this.nodeData.overflow}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: flexWrap=${this.nodeData.flexWrap}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: parent.display=${this.parentData.display}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: flexGrow=${this.nodeData.flexGrow}`);
    }

    // Don't convert if clipping/scrolling is intentional
    if (this.nodeData.clipsContent || this.nodeData.overflow === 'scroll') return false;
    
    // Don't convert if content can wrap
    if (this.nodeData.flexWrap === 'wrap' || this.parentData.figmaLayoutWrap === 'WRAP') return false;
    
    // Don't convert valid flex-grow scenarios unless parent lacks space
    if (this.parentData.display === 'flex' && this.nodeData.flexGrow && this.nodeData.flexGrow > 0) {
      // Only convert if parent would be smaller than child's content
      const lacksSpace = this.parentLacksSpaceForChild();
      if (this.nodeData.nodeId === 'node-33') {
        console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: parentLacksSpaceForChild=${lacksSpace}`);
      }
      return lacksSpace;
    }
    
    // Check for deadlock conditions based on actual layout properties
    const parentIsHugging = (
      (this.parentData.figmaLayoutMode === 'VERTICAL' && this.parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
      (this.parentData.figmaLayoutMode === 'HORIZONTAL' && this.parentData.figmaPrimaryAxisSizingMode === 'AUTO') ||
      (this.parentData.figmaLayoutMode === 'GRID' && this.parentData.figmaPrimaryAxisSizingMode === 'AUTO')
    );
    
    const childIsFilling = (
      (this.parentData.figmaLayoutMode === 'VERTICAL' && (this.nodeData.figmaLayoutSizingVertical === 'FILL' || !!(this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0))) ||
      (this.parentData.figmaLayoutMode === 'HORIZONTAL' && (this.nodeData.figmaLayoutSizingHorizontal === 'FILL' || !!(this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0))) ||
      (this.parentData.figmaLayoutMode === 'GRID' && (this.nodeData.figmaLayoutSizingVertical === 'FILL' || !!(this.nodeData.figmaLayoutGrow && this.nodeData.figmaLayoutGrow > 0)))
    );
    
    return parentIsHugging && childIsFilling;
  }

  /**
   * Check if parent has insufficient space for child's content
   */
  private parentLacksSpaceForChild(): boolean {
    if (!this.parentData) return false;
    
    // Estimate child's minimum content size
    const childMinHeight = this.nodeData.fontSize ? (this.nodeData.fontSize as number) * 1.2 : 20;
    const childPadding = this.nodeData.padding ? 
      (this.nodeData.padding.top as number) + (this.nodeData.padding.bottom as number) : 0;
    const childMinSize = childMinHeight + childPadding;
    
    // For flex containers, check if child would get less space than needed
    const parentHeight = this.parentData.height as number || 0;
    const parentPadding = this.parentData.padding ? 
      (this.parentData.padding.top as number) + (this.parentData.padding.bottom as number) : 0;
    const availableSpace = parentHeight - parentPadding;
    
    // Count flex-grow children to estimate space allocation
    const flexGrowChildren = this.parentData.children?.filter(child => child.flexGrow && child.flexGrow > 0) || [];
    const totalFlexGrow = flexGrowChildren.reduce((sum, child) => sum + (child.flexGrow || 0), 0);
    
    // Estimate space this child would get
    const childFlexGrow = this.nodeData.flexGrow || 0;
    const childAllocatedSpace = totalFlexGrow > 0 ? (availableSpace * childFlexGrow / totalFlexGrow) : availableSpace;
    
    const lacksSpace = childAllocatedSpace < childMinSize;
    
    // Debug logging for node-33
    if (this.nodeData.nodeId === 'node-33') {
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: childMinSize=${childMinSize}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: parentHeight=${parentHeight}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: availableSpace=${availableSpace}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: flexGrowChildren=${flexGrowChildren.length}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: totalFlexGrow=${totalFlexGrow}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: childFlexGrow=${childFlexGrow}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: childAllocatedSpace=${childAllocatedSpace}`);
      console.log(`[SIZING CONSTRAINTS DEBUG] Node ${this.nodeData.nodeId}: lacksSpace=${lacksSpace}`);
    }
    
    return lacksSpace;
  }
}