/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';

export interface ZIndexChild {
  figmaNode: SceneNode;
  nodeData: NodeData;
}

/**
 * Reorders absolutely/fixed positioned children within a parent frame by z-index ascending.
 * Figma renders last child on top, so ascending order = correct visual stacking.
 * 
 * IMPORTANT: Only reorders positioned children (absolute/fixed). CSS z-index on
 * static/relative elements in normal flow does NOT change document order — it only
 * affects visual stacking when elements overlap. Reordering flow children would
 * break vertical/horizontal layout ordering.
 */
export class ZIndexOrderingCommand implements Command {
  readonly id: string;
  readonly type = CommandType.Z_INDEX_ORDERING;
  readonly priority = CommandPriority.Z_INDEX_ORDERING;

  constructor(
    private parent: FrameNode,
    private children: ZIndexChild[]
  ) {
    this.id = generateCommandId(this.type);
  }

  execute(): void {
    // Only reorder the absolutely positioned children among themselves
    const positioned = this.children.filter(
      c => c.nodeData.positioningContext === 'absolute' || c.nodeData.positioningContext === 'fixed'
    );
    if (positioned.length < 2) return;
    
    const sorted = [...positioned].sort((a, b) => (a.nodeData.zIndex ?? 0) - (b.nodeData.zIndex ?? 0));
    // Move positioned children to the end (on top) in z-index order
    for (const item of sorted) {
      this.parent.appendChild(item.figmaNode as any);
    }
  }

  canExecute(): boolean {
    // Only consider absolutely positioned children for z-index reordering
    const positioned = this.children.filter(
      c => c.nodeData.positioningContext === 'absolute' || c.nodeData.positioningContext === 'fixed'
    );
    if (positioned.length < 2) return false;
    
    const zValues = positioned.map(c => c.nodeData.zIndex ?? 0);
    const first = zValues[0];
    return zValues.some(z => z !== first);
  }

  getDescription(): string {
    return `Reorder absolutely positioned children by z-index in parent frame`;
  }
}
