/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';

export interface ZIndexChild {
  figmaNode: SceneNode;
  nodeData: NodeData;
}

/**
 * Reorders children within a parent frame by z-index ascending.
 * Figma renders last child on top, so ascending order = correct visual stacking.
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
    const sorted = [...this.children].sort((a, b) => (a.nodeData.zIndex ?? 0) - (b.nodeData.zIndex ?? 0));
    for (let i = 0; i < sorted.length; i++) {
      this.parent.insertChild(i, sorted[i].figmaNode as any);
    }
  }

  canExecute(): boolean {
    const zValues = this.children.map(c => c.nodeData.zIndex);
    const first = zValues[0];
    return zValues.some(z => z !== first);
  }

  getDescription(): string {
    return `Reorder children by z-index in parent frame`;
  }
}
