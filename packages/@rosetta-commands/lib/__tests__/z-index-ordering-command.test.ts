import { describe, test, expect } from 'bun:test';
import { ZIndexOrderingCommand } from '../z-index-ordering-command';
import type { NodeData } from '@rosetta/types';

/** Creates a mock FrameNode with children that track insertChild calls */
function createMockParent(childConfigs: { name: string; nodeData: NodeData }[]) {
  const children: any[] = childConfigs.map(({ name, nodeData }) => ({
    name,
    _nodeData: nodeData,
  }));

  const parent: any = {
    children: [...children],
    insertChild(index: number, child: any) {
      const currentIndex = this.children.indexOf(child);
      if (currentIndex !== -1) this.children.splice(currentIndex, 1);
      this.children.splice(index, 0, child);
    },
  };

  return { parent, children };
}

describe('ZIndexOrderingCommand', () => {
  test('reorders children by z-index ascending (lowest first, highest rendered on top)', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 3 } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 1 } },
      { name: 'C', nodeData: { nodeId: 'node-3', zIndex: 2 } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    command.execute();

    expect(parent.children.map((c: any) => c.name)).toEqual(['B', 'C', 'A']);
  });

  test('equal z-index preserves DOM order', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 1 } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 1 } },
      { name: 'C', nodeData: { nodeId: 'node-3', zIndex: 1 } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    command.execute();

    expect(parent.children.map((c: any) => c.name)).toEqual(['A', 'B', 'C']);
  });

  test('canExecute returns false when no child has a differing z-index', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1' } },
      { name: 'B', nodeData: { nodeId: 'node-2' } },
      { name: 'C', nodeData: { nodeId: 'node-3' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(false);
  });

  test('canExecute returns true when at least one child has a different z-index', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 1 } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 2 } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(true);
  });

  test('reorders per-parent independently (not global)', () => {
    const { parent: parent1, children: children1 } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 2 } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 1 } },
    ]);
    const { parent: parent2, children: children2 } = createMockParent([
      { name: 'X', nodeData: { nodeId: 'node-3', zIndex: 3 } },
      { name: 'Y', nodeData: { nodeId: 'node-4', zIndex: 1 } },
    ]);

    const cmd1 = new ZIndexOrderingCommand(parent1, children1.map((c, i) => ({
      figmaNode: c,
      nodeData: children1[i]._nodeData,
    })));
    const cmd2 = new ZIndexOrderingCommand(parent2, children2.map((c, i) => ({
      figmaNode: c,
      nodeData: children2[i]._nodeData,
    })));

    cmd1.execute();
    cmd2.execute();

    expect(parent1.children.map((c: any) => c.name)).toEqual(['B', 'A']);
    expect(parent2.children.map((c: any) => c.name)).toEqual(['Y', 'X']);
  });
});
