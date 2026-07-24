/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';
import { safeExecute } from '@rosetta/utils';

/**
 * Command for fixing flex container sizing
 * 
 * This command captures the exact Figma node and data references during creation,
 * eliminating traversal bugs when processing flex and grid container sizing.
 */
export class FlexSizingCommand implements Command {
  readonly id: string;
  readonly type = CommandType.FLEX_SIZING;
  readonly priority = CommandPriority.FLEX_SIZING;
  readonly dependencies = [CommandType.SIZING_CONSTRAINTS] as const; // Depends on sizing constraints

  constructor(
    private figmaNode: FrameNode,
    private nodeData: NodeData
  ) {
    this.id = generateCommandId(this.type);
  }

  canExecute(): boolean {
    // Respect the preprocessor's sizing decision — if it explicitly set HUG or FIXED
    // (e.g., flex child with no flex-grow, or pinned at minWidth), don't override to FILL
    if (this.nodeData.figmaLayoutSizingHorizontal === 'HUG' || 
        this.nodeData.figmaLayoutSizingHorizontal === 'FIXED') {
      return false;
    }

    return !!(
      (this.nodeData.display === 'flex' && (this.nodeData.widthCSS === 'auto' || !this.nodeData.widthCSS)) ||
      this.nodeData.display === 'grid'
    );
  }

  async execute(): Promise<void> {
    // Handle flex containers with auto width that should fill
    if (this.nodeData.display === 'flex' && (this.nodeData.widthCSS === 'auto' || !this.nodeData.widthCSS)) {
      if (this.figmaNode.layoutMode === 'HORIZONTAL' || this.figmaNode.layoutMode === 'VERTICAL') {
        await safeExecute(
          () => {
            this.figmaNode.layoutSizingHorizontal = 'FILL';
          },
          'layout',
          `Setting flex container sizing for ${this.nodeData.name || 'unnamed node'}`
        ).catch(() => {
          // Fallback to older API if newer one fails
          this.figmaNode.layoutAlign = 'STRETCH';
        });
      }
    }
    
    // Handle grid containers that should fill width
    if (this.nodeData.display === 'grid') {
      if (this.figmaNode.layoutMode === 'GRID') {
        await safeExecute(
          () => {
            this.figmaNode.layoutSizingHorizontal = 'FILL';
          },
          'layout',
          `Setting grid container sizing for ${this.nodeData.name || 'unnamed node'}`
        ).catch(() => {
          // Fallback to older API if newer one fails
          this.figmaNode.layoutAlign = 'STRETCH';
        });
      }
    }
  }

  getDescription(): string {
    const containerType = this.nodeData.display === 'flex' ? 'flex' : 'grid';
    return `Fix ${containerType} container sizing for ${this.nodeData.name || 'unnamed container'}`;
  }
}