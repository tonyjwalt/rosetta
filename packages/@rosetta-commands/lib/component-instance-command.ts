/// <reference types="@figma/plugin-typings" />

import type { Command } from './index';
import { CommandPriority, CommandType, generateCommandId } from './index';
import type { NodeData } from '@rosetta/types';

/**
 * Command for adjusting component instance sizing and positioning after creation
 * 
 * Ensures Figma Component instances respect the DOM-extracted dimensions.
 */
export class ComponentInstanceCommand implements Command {
  readonly id: string;
  readonly type = CommandType.COMPONENT_INSTANCE;
  readonly priority = CommandPriority.COMPONENT_INSTANCE;
  readonly dependencies = [] as const;

  constructor(
    private figmaNode: FrameNode | InstanceNode,
    private nodeData: NodeData
  ) {
    this.id = generateCommandId(this.type);
  }

  canExecute(): boolean {
    try {
      return !!this.figmaNode && !this.figmaNode.removed;
    } catch { return false; }
  }

  async execute(): Promise<void> {
    const width = Number(this.nodeData.width) || 0;
    const height = Number(this.nodeData.height) || 0;
    const x = Number(this.nodeData.x) || 0;
    const y = Number(this.nodeData.y) || 0;

    if (width > 0 && height > 0) {
      this.figmaNode.resize(width, height);
    }
    this.figmaNode.x = x;
    this.figmaNode.y = y;
  }

  getDescription(): string {
    return `Apply component instance sizing to ${this.nodeData.reactComponent?.displayName || this.nodeData.name || 'unnamed component'}`;
  }
}