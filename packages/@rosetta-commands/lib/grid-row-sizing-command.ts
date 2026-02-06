/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';

/**
 * Command for fixing grid row sizing for auto-fit grids
 * 
 * This command captures the exact Figma grid node and data references during creation,
 * eliminating traversal bugs when processing CSS Grid auto-fit layouts.
 */
export class GridRowSizingCommand implements Command {
  readonly id: string;
  readonly type = CommandType.GRID_ROW_SIZING;
  readonly priority = CommandPriority.GRID_ROW_SIZING;
  readonly dependencies = [CommandType.SIZING_CONSTRAINTS] as const; // Depends on sizing constraints

  constructor(
    private figmaNode: FrameNode,
    private nodeData: NodeData
  ) {
    this.id = generateCommandId(this.type);
  }

  canExecute(): boolean {
    return !!(
      this.nodeData.figmaGridAutoFit && 
      this.nodeData.children && 
      this.figmaNode.layoutMode === 'GRID'
    );
  }

  async execute(): Promise<void> {
    const childrenCount = this.nodeData.children?.length || 0;
    const columnsCount = this.figmaNode.gridColumnSizes?.length || childrenCount;
    const rowsNeeded = Math.ceil(childrenCount / columnsCount);
    
    // Set grid row count
    (this.figmaNode as any).gridRowCount = rowsNeeded;
    
    // Create HUG rows for the calculated number of rows
    const rowSizes: GridTrackSize[] = [];
    for (let i = 0; i < rowsNeeded; i++) {
      rowSizes.push({ type: 'HUG', value: 0 });
    }
    
    this.figmaNode.gridRowSizes = rowSizes;
  }

  getDescription(): string {
    const childrenCount = this.nodeData.children?.length || 0;
    const columnsCount = this.figmaNode.gridColumnSizes?.length || childrenCount;
    const rowsNeeded = Math.ceil(childrenCount / columnsCount);
    
    return `Fix grid row sizing for ${this.nodeData.name || 'unnamed grid'} (${childrenCount} children → ${rowsNeeded} rows)`;
  }
}