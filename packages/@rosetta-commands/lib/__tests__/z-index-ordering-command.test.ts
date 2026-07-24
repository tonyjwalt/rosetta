import { describe, test, expect } from 'bun:test';
import { ZIndexOrderingCommand } from '../z-index-ordering-command';
import type { NodeData } from '@rosetta/types';

/** Creates a mock FrameNode with children that track insertChild/appendChild calls */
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
    appendChild(child: any) {
      const currentIndex = this.children.indexOf(child);
      if (currentIndex !== -1) this.children.splice(currentIndex, 1);
      this.children.push(child);
    },
  };

  return { parent, children };
}

describe('ZIndexOrderingCommand', () => {
  test('reorders absolutely positioned children by z-index ascending', () => {
    const { parent, children } = createMockParent([
      { name: 'Flow', nodeData: { nodeId: 'node-0', positioningContext: 'static' } },
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 3, positioningContext: 'absolute' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 1, positioningContext: 'absolute' } },
      { name: 'C', nodeData: { nodeId: 'node-3', zIndex: 2, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    command.execute();

    // Flow stays first, positioned children reordered by z-index at the end
    expect(parent.children.map((c: any) => c.name)).toEqual(['Flow', 'B', 'C', 'A']);
  });

  test('does not reorder static/relative positioned children even with different z-index', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 3, positioningContext: 'static' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 1, positioningContext: 'static' } },
      { name: 'C', nodeData: { nodeId: 'node-3', zIndex: 2, positioningContext: 'static' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(false);
  });

  test('canExecute returns false when all children are flow-positioned', () => {
    const { parent, children } = createMockParent([
      { name: 'Header', nodeData: { nodeId: 'node-1', zIndex: 0, positioningContext: 'static' } },
      { name: 'White', nodeData: { nodeId: 'node-2', zIndex: 1, positioningContext: 'static' } },
      { name: 'Gray', nodeData: { nodeId: 'node-3', zIndex: 0, positioningContext: 'static' } },
      { name: 'Footer', nodeData: { nodeId: 'node-4', zIndex: 0, positioningContext: 'static' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    // Even though z-index values differ, we don't reorder flow children
    expect(command.canExecute()).toBe(false);
  });

  test('canExecute returns false with only one absolute child', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', positioningContext: 'static' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 5, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    // Need at least 2 positioned children to reorder
    expect(command.canExecute()).toBe(false);
  });

  test('canExecute returns true when multiple absolute children have different z-index', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 1, positioningContext: 'absolute' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 2, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(true);
  });

  test('canExecute returns false when absolute children have same z-index', () => {
    const { parent, children } = createMockParent([
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 2, positioningContext: 'absolute' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 2, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(false);
  });

  test('handles fixed positioning same as absolute', () => {
    const { parent, children } = createMockParent([
      { name: 'Flow', nodeData: { nodeId: 'node-0', positioningContext: 'static' } },
      { name: 'A', nodeData: { nodeId: 'node-1', zIndex: 10, positioningContext: 'fixed' } },
      { name: 'B', nodeData: { nodeId: 'node-2', zIndex: 5, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    expect(command.canExecute()).toBe(true);
    command.execute();

    // Flow stays, positioned reordered: B(z=5) then A(z=10) at end
    expect(parent.children.map((c: any) => c.name)).toEqual(['Flow', 'B', 'A']);
  });

  test('preserves flow order when positioned children are reordered', () => {
    const { parent, children } = createMockParent([
      { name: 'Flow1', nodeData: { nodeId: 'node-1', positioningContext: 'static' } },
      { name: 'Abs1', nodeData: { nodeId: 'node-2', zIndex: 3, positioningContext: 'absolute' } },
      { name: 'Flow2', nodeData: { nodeId: 'node-3', positioningContext: 'static' } },
      { name: 'Abs2', nodeData: { nodeId: 'node-4', zIndex: 1, positioningContext: 'absolute' } },
    ]);

    const command = new ZIndexOrderingCommand(parent, children.map((c, i) => ({
      figmaNode: c,
      nodeData: children[i]._nodeData,
    })));

    command.execute();

    // Flow children stay in place, abs children moved to end in z-order
    expect(parent.children.map((c: any) => c.name)).toEqual(['Flow1', 'Flow2', 'Abs2', 'Abs1']);
  });
});
