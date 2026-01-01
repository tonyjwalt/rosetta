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
    // Only execute if we have parent context and potential conflicts
    return !!(this.parentData && this.shouldConvertFillToHug());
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

    // Don't convert if clipping/scrolling is intentional
    if (this.nodeData.clipsContent || this.nodeData.overflow === 'scroll') return false;
    
    // Don't convert if content can wrap
    if (this.nodeData.flexWrap === 'wrap' || this.parentData.figmaLayoutWrap === 'WRAP') return false;
    
    // Don't convert valid flex-grow scenarios - these should work with FILL sizing
    if (this.parentData.display === 'flex' && this.nodeData.flexGrow && this.nodeData.flexGrow > 0) {
      return false;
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
}