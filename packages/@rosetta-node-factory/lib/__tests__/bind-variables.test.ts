/// <reference types="@figma/plugin-typings" />

import { describe, test, expect, beforeEach } from 'bun:test';
import { bindVariables } from '../variable-binding';

// Mock Figma global
const mockCollections: any[] = [];
const mockVariables: any[] = [];
let createdVariables: any[] = [];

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

beforeEach(() => {
  mockCollections.length = 0;
  mockVariables.length = 0;
  createdVariables = [];
});

describe('bindVariables', () => {
  test('binds text color fill to variable when cssVariables.color is set', async () => {
    const node = {
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }] as any,
    };

    await bindVariables(node as any, {
      color: '#ff0000',
      cssVariables: { color: '--primary' },
    });

    expect(node.fills[0].boundVariables).toBeDefined();
    expect(node.fills[0].boundVariables.color).toBeDefined();
    expect(createdVariables[0].name).toBe('primary');
    expect(createdVariables[0].resolvedType).toBe('COLOR');
  });

  test('binds frame fill to variable when cssVariables.backgroundColor is set', async () => {
    const node = {
      fills: [{ type: 'SOLID', color: { r: 0, g: 0.5, b: 1 } }] as any,
    };

    await bindVariables(node as any, {
      backgroundColor: '#0080ff',
      cssVariables: { backgroundColor: '--bg-surface' },
    });

    expect(node.fills[0].boundVariables).toBeDefined();
    expect(node.fills[0].boundVariables.color).toBeDefined();
    expect(createdVariables[0].name).toBe('bg-surface');
    expect(createdVariables[0].resolvedType).toBe('COLOR');
  });

  test('no-op when cssVariables is absent', async () => {
    const node = {
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }] as any,
    };

    await bindVariables(node as any, { color: '#ff0000' });

    expect(node.fills[0].boundVariables).toBeUndefined();
    expect(createdVariables).toHaveLength(0);
  });

  test('no-op when fills are empty', async () => {
    const node = { fills: [] as any };

    await bindVariables(node as any, {
      color: '#ff0000',
      cssVariables: { color: '--primary' },
    });

    expect(createdVariables).toHaveLength(0);
  });

  test('no-op when fill is not SOLID', async () => {
    const node = {
      fills: [{ type: 'GRADIENT_LINEAR', gradientStops: [] }] as any,
    };

    await bindVariables(node as any, {
      color: '#ff0000',
      cssVariables: { color: '--primary' },
    });

    expect(createdVariables).toHaveLength(0);
  });
});
