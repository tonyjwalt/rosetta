/// <reference types="@figma/plugin-typings" />

import { describe, test, expect, beforeEach } from 'bun:test';
import { findOrCreateCollection, findOrCreateColorVariable, bindTextFillToVariable } from '../variable-binding';

// Mock Figma global
const mockCollections: any[] = [];
const mockVariables: any[] = [];
let createdCollections: any[] = [];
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
      createdCollections.push(collection);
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
  createdCollections = [];
  createdVariables = [];
});

describe('findOrCreateCollection', () => {
  test('returns existing "Rosetta Imports" collection', async () => {
    const existing = {
      id: 'existing-id',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: [],
    };
    mockCollections.push(existing);

    const result = await findOrCreateCollection();

    expect(result).toBe(existing);
    expect(createdCollections).toHaveLength(0);
  });

  test('creates collection when none exists', async () => {
    const result = await findOrCreateCollection();

    expect(result.name).toBe('Rosetta Imports');
    expect(createdCollections).toHaveLength(1);
  });
});

describe('findOrCreateColorVariable', () => {
  test('creates variable with stripped name and sets color value', async () => {
    const collection = {
      id: 'col-1',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: [],
    };
    mockCollections.push(collection);

    const result = await findOrCreateColorVariable('--my-red', { r: 1, g: 0, b: 0 });

    expect(result.name).toBe('my-red');
    expect(result.resolvedType).toBe('COLOR');
    expect(createdVariables).toHaveLength(1);
  });

  test('reuses existing variable with same name in collection', async () => {
    const collection = {
      id: 'col-1',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: ['var-existing'],
    };
    mockCollections.push(collection);

    const existingVar = {
      id: 'var-existing',
      name: 'my-red',
      resolvedType: 'COLOR',
      variableCollectionId: 'col-1',
      setValueForMode: () => {},
    };
    mockVariables.push(existingVar);

    const result = await findOrCreateColorVariable('--my-red', { r: 1, g: 0, b: 0 });

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
  });
});

describe('bindTextFillToVariable', () => {
  test('binds color fill to variable when cssVariables.color is set', async () => {
    const collection = {
      id: 'col-1',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: [],
    };
    mockCollections.push(collection);

    const textNode = {
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }] as any,
    };

    const nodeData = {
      color: '#ff0000',
      cssVariables: { color: '--my-red' },
    };

    await bindTextFillToVariable(textNode as any, nodeData);

    expect(textNode.fills[0].boundVariables).toBeDefined();
    expect(textNode.fills[0].boundVariables.color).toBeDefined();
    expect(createdVariables).toHaveLength(1);
    expect(createdVariables[0].name).toBe('my-red');
  });

  test('no-op when cssVariables is absent', async () => {
    const textNode = {
      fills: [{ type: 'SOLID', color: { r: 1, g: 0, b: 0 } }] as any,
    };

    await bindTextFillToVariable(textNode as any, { color: '#ff0000' });

    expect(textNode.fills[0].boundVariables).toBeUndefined();
    expect(createdVariables).toHaveLength(0);
  });
});
