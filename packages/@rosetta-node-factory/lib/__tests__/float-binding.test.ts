/// <reference types="@figma/plugin-typings" />

import { describe, test, expect, beforeEach } from 'bun:test';
import { bindVariables } from '../variable-binding';

// Mock Figma global
const mockCollections: any[] = [];
const mockVariables: any[] = [];
let createdVariables: any[] = [];
let boundVariableCalls: { nodeId: string; field: string; variableId: string }[] = [];

(globalThis as any).figma = {
  mixed: Symbol('mixed'),
  variables: {
    getLocalVariableCollectionsAsync: async () => mockCollections,
    createVariableCollection: (name: string) => {
      const collection = {
        id: `collection-${Date.now()}`,
        name,
        modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
        defaultModeId: 'mode-1',
        variableIds: [],
      };
      mockCollections.push(collection);
      return collection;
    },
    getLocalVariablesAsync: async (type?: string) => {
      if (type) return mockVariables.filter(v => v.resolvedType === type);
      return mockVariables;
    },
    createVariable: (name: string, collection: any, resolvedType: string) => {
      const variable = {
        id: `var-${Date.now()}-${Math.random()}`,
        name,
        resolvedType,
        variableCollectionId: collection.id,
        setValueForMode: () => {},
      };
      createdVariables.push(variable);
      mockVariables.push(variable);
      return variable;
    },
    setBoundVariableForPaint: (paint: any, field: string, variable: any) => {
      return { ...paint, boundVariables: { [field]: { id: variable.id } } };
    },
  },
};

function createMockFrameNode(overrides: Record<string, any> = {}): any {
  const nodeId = `frame-${Date.now()}`;
  return {
    id: nodeId,
    fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }],
    paddingTop: 0,
    paddingRight: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    itemSpacing: 0,
    topLeftRadius: 0,
    topRightRadius: 0,
    bottomLeftRadius: 0,
    bottomRightRadius: 0,
    setBoundVariable(field: string, variable: any) {
      boundVariableCalls.push({ nodeId, field, variableId: variable.id });
    },
    ...overrides,
  };
}

function createMockTextNode(overrides: Record<string, any> = {}): any {
  const nodeId = `text-${Date.now()}`;
  return {
    id: nodeId,
    fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }],
    fontSize: 16,
    setBoundVariable(field: string, variable: any) {
      boundVariableCalls.push({ nodeId, field, variableId: variable.id });
    },
    ...overrides,
  };
}

beforeEach(() => {
  mockCollections.length = 0;
  mockVariables.length = 0;
  createdVariables = [];
  boundVariableCalls = [];
});

describe('bindVariables - FLOAT padding binding', () => {
  test('binds uniform padding variable to all four sides', async () => {
    const node = createMockFrameNode({ paddingTop: 16, paddingRight: 16, paddingBottom: 16, paddingLeft: 16 });

    await bindVariables(node, {
      padding: { top: 16, right: 16, bottom: 16, left: 16 },
      cssVariables: { padding: '--spacing-4' },
    }, 'FRAME');

    expect(boundVariableCalls).toHaveLength(4);
    expect(boundVariableCalls.map(c => c.field).sort()).toEqual(
      ['paddingBottom', 'paddingLeft', 'paddingRight', 'paddingTop']
    );
    expect(createdVariables).toHaveLength(1);
    expect(createdVariables[0].name).toBe('spacing-4');
    expect(createdVariables[0].resolvedType).toBe('FLOAT');
  });

  test('binds individual padding side variables', async () => {
    const node = createMockFrameNode({ paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16 });

    await bindVariables(node, {
      padding: { top: 8, right: 16, bottom: 8, left: 16 },
      cssVariables: {
        paddingTop: '--spacing-2',
        paddingRight: '--spacing-4',
        paddingBottom: '--spacing-2',
        paddingLeft: '--spacing-4',
      },
    }, 'FRAME');

    // Should bind each side individually
    const topBindings = boundVariableCalls.filter(c => c.field === 'paddingTop');
    const rightBindings = boundVariableCalls.filter(c => c.field === 'paddingRight');
    expect(topBindings).toHaveLength(1);
    expect(rightBindings).toHaveLength(1);

    // spacing-2 reused for top and bottom
    expect(createdVariables.filter(v => v.name === 'spacing-2')).toHaveLength(1);
    expect(createdVariables.filter(v => v.name === 'spacing-4')).toHaveLength(1);
  });

  test('individual padding sides override uniform padding binding', async () => {
    const node = createMockFrameNode({ paddingTop: 8, paddingRight: 16, paddingBottom: 8, paddingLeft: 16 });

    await bindVariables(node, {
      padding: { top: 8, right: 16, bottom: 8, left: 16 },
      cssVariables: {
        padding: '--spacing-4',       // uniform
        paddingTop: '--spacing-2',    // specific override
      },
    }, 'FRAME');

    // paddingTop should be bound to spacing-2, rest to spacing-4
    const topBinding = boundVariableCalls.find(c => c.field === 'paddingTop');
    const rightBinding = boundVariableCalls.find(c => c.field === 'paddingRight');
    expect(topBinding).toBeDefined();
    expect(rightBinding).toBeDefined();

    // The top should use spacing-2's variable, not spacing-4
    const spacing2Var = createdVariables.find(v => v.name === 'spacing-2');
    const spacing4Var = createdVariables.find(v => v.name === 'spacing-4');
    expect(topBinding!.variableId).toBe(spacing2Var!.id);
    expect(rightBinding!.variableId).toBe(spacing4Var!.id);
  });
});

describe('bindVariables - FLOAT gap binding', () => {
  test('binds gap variable to itemSpacing field', async () => {
    const node = createMockFrameNode({ itemSpacing: 12 });

    await bindVariables(node, {
      figmaItemSpacing: 12,
      cssVariables: { gap: '--spacing-3' },
    }, 'FRAME');

    expect(boundVariableCalls).toHaveLength(1);
    expect(boundVariableCalls[0].field).toBe('itemSpacing');
    expect(createdVariables[0].name).toBe('spacing-3');
    expect(createdVariables[0].resolvedType).toBe('FLOAT');
  });

  test('reuses existing FLOAT variable for gap', async () => {
    const existingVar = {
      id: 'var-existing-spacing',
      name: 'spacing-3',
      resolvedType: 'FLOAT',
      variableCollectionId: 'ds-col',
      setValueForMode: () => {},
    };
    mockVariables.push(existingVar);

    const node = createMockFrameNode({ itemSpacing: 12 });

    await bindVariables(node, {
      figmaItemSpacing: 12,
      cssVariables: { gap: '--spacing-3' },
    }, 'FRAME');

    expect(boundVariableCalls).toHaveLength(1);
    expect(boundVariableCalls[0].variableId).toBe('var-existing-spacing');
    expect(createdVariables).toHaveLength(0);
  });
});

describe('bindVariables - FLOAT fontSize binding', () => {
  test('binds fontSize variable on text node', async () => {
    const node = createMockTextNode({ fontSize: 20 });

    await bindVariables(node, {
      color: '#000000',
      fontSize: 20,
      cssVariables: { fontSize: '--text-lg' },
    }, 'TEXT');

    expect(boundVariableCalls).toHaveLength(1);
    expect(boundVariableCalls[0].field).toBe('fontSize');
    expect(createdVariables[0].name).toBe('text-lg');
    expect(createdVariables[0].resolvedType).toBe('FLOAT');
  });

  test('does NOT bind fontSize on a frame node', async () => {
    const node = createMockFrameNode();

    await bindVariables(node, {
      fontSize: 20,
      cssVariables: { fontSize: '--text-lg' },
    }, 'FRAME');

    // fontSize is only valid on TEXT nodes
    const fontSizeBindings = boundVariableCalls.filter(c => c.field === 'fontSize');
    expect(fontSizeBindings).toHaveLength(0);
  });
});

describe('bindVariables - FLOAT borderRadius binding', () => {
  test('binds uniform borderRadius variable to all four corners', async () => {
    const node = createMockFrameNode({
      topLeftRadius: 8,
      topRightRadius: 8,
      bottomLeftRadius: 8,
      bottomRightRadius: 8,
    });

    await bindVariables(node, {
      borderRadius: 8,
      cssVariables: { borderRadius: '--radius-md' },
    }, 'FRAME');

    expect(boundVariableCalls).toHaveLength(4);
    expect(boundVariableCalls.map(c => c.field).sort()).toEqual(
      ['bottomLeftRadius', 'bottomRightRadius', 'topLeftRadius', 'topRightRadius']
    );
    expect(createdVariables).toHaveLength(1);
    expect(createdVariables[0].name).toBe('radius-md');
    expect(createdVariables[0].resolvedType).toBe('FLOAT');
  });
});

describe('bindVariables - FLOAT binding does not interfere with COLOR binding', () => {
  test('binds both backgroundColor (COLOR) and padding (FLOAT) on same frame', async () => {
    const node = createMockFrameNode({
      fills: [{ type: 'SOLID', color: { r: 0.12, g: 0.17, b: 0.28 } }],
      paddingTop: 16,
      paddingRight: 16,
      paddingBottom: 16,
      paddingLeft: 16,
    });

    await bindVariables(node, {
      backgroundColor: 'rgb(31, 43, 71)',
      padding: { top: 16, right: 16, bottom: 16, left: 16 },
      cssVariables: {
        backgroundColor: '--color-surface',
        padding: '--spacing-4',
      },
    }, 'FRAME');

    // COLOR binding via paint
    expect(node.fills[0].boundVariables).toBeDefined();
    expect(node.fills[0].boundVariables.color).toBeDefined();

    // FLOAT binding via setBoundVariable
    expect(boundVariableCalls).toHaveLength(4); // 4 padding sides
    expect(boundVariableCalls[0].field).toBe('paddingTop');

    // Verify correct variable types created
    const colorVars = createdVariables.filter(v => v.resolvedType === 'COLOR');
    const floatVars = createdVariables.filter(v => v.resolvedType === 'FLOAT');
    expect(colorVars).toHaveLength(1);
    expect(floatVars).toHaveLength(1);
  });

  test('text node binds color (COLOR) and fontSize (FLOAT) together', async () => {
    const node = createMockTextNode({
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }],
      fontSize: 20,
    });

    await bindVariables(node, {
      color: '#ff0000',
      fontSize: 20,
      cssVariables: {
        color: '--color-text',
        fontSize: '--text-lg',
      },
    }, 'TEXT');

    // COLOR binding
    expect(node.fills[0].boundVariables).toBeDefined();

    // FLOAT binding
    expect(boundVariableCalls).toHaveLength(1);
    expect(boundVariableCalls[0].field).toBe('fontSize');
  });
});

describe('bindVariables - FLOAT no-op cases', () => {
  test('no-op when cssVariables has no FLOAT properties', async () => {
    const node = createMockFrameNode();

    await bindVariables(node, {
      cssVariables: { backgroundColor: '--color-surface' },
    }, 'FRAME');

    // Only COLOR binding occurs, no setBoundVariable calls
    expect(boundVariableCalls).toHaveLength(0);
  });

  test('no-op when cssVariables is absent', async () => {
    const node = createMockFrameNode();

    await bindVariables(node, {}, 'FRAME');

    expect(boundVariableCalls).toHaveLength(0);
    expect(createdVariables).toHaveLength(0);
  });
});
