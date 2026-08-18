/// <reference types="@figma/plugin-typings" />

import { describe, test, expect, beforeEach } from 'bun:test';
import { findOrCreateFloatVariable } from '../variable-binding';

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
  },
};

beforeEach(() => {
  mockCollections.length = 0;
  mockVariables.length = 0;
  createdCollections = [];
  createdVariables = [];
});

describe('findOrCreateFloatVariable', () => {
  test('creates FLOAT variable with stripped name and sets numeric value', async () => {
    const collection = {
      id: 'col-1',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: [],
    };
    mockCollections.push(collection);

    const result = await findOrCreateFloatVariable('--spacing-4', 16);

    expect(result.name).toBe('spacing-4');
    expect(result.resolvedType).toBe('FLOAT');
    expect(createdVariables).toHaveLength(1);
  });

  test('reuses existing FLOAT variable with same name', async () => {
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
      name: 'spacing-4',
      resolvedType: 'FLOAT',
      variableCollectionId: 'col-1',
      setValueForMode: () => {},
    } as unknown as Variable;
    mockVariables.push(existingVar);

    const result = await findOrCreateFloatVariable('--spacing-4', 16);

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
  });

  test('finds FLOAT variable in a different collection (cross-collection search)', async () => {
    const designSystemCollection = {
      id: 'ds-col',
      name: 'Design System',
      modes: [{ modeId: 'mode-ds', name: 'Default' }],
      defaultModeId: 'mode-ds',
      variableIds: ['var-ds-spacing'],
    };
    mockCollections.push(designSystemCollection);

    const existingVar = {
      id: 'var-ds-spacing',
      name: 'spacing-4',
      resolvedType: 'FLOAT',
      variableCollectionId: 'ds-col',
      setValueForMode: () => {},
    } as unknown as Variable;
    mockVariables.push(existingVar);

    const result = await findOrCreateFloatVariable('--spacing-4', 16);

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
  });

  test('creates in Rosetta Imports when no match exists anywhere', async () => {
    const rosettaCollection = {
      id: 'rosetta-col',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-r', name: 'Mode 1' }],
      defaultModeId: 'mode-r',
      variableIds: [],
    };
    mockCollections.push(rosettaCollection);

    const result = await findOrCreateFloatVariable('--text-lg', 20);

    expect(result.name).toBe('text-lg');
    expect(result.variableCollectionId).toBe('rosetta-col');
    expect(createdVariables).toHaveLength(1);
  });

  test('case-sensitive: --Spacing-4 does NOT match spacing-4', async () => {
    const collection = {
      id: 'ds-col',
      name: 'Design System',
      modes: [{ modeId: 'mode-1', name: 'Default' }],
      defaultModeId: 'mode-1',
      variableIds: ['var-lower'],
    };
    mockCollections.push(collection);

    const existingVar = {
      id: 'var-lower',
      name: 'spacing-4',
      resolvedType: 'FLOAT',
      variableCollectionId: 'ds-col',
      setValueForMode: () => {},
    };
    mockVariables.push(existingVar);

    const result = await findOrCreateFloatVariable('--Spacing-4', 16);

    expect(result).not.toBe(existingVar);
    expect(result.name).toBe('Spacing-4');
    expect(createdVariables).toHaveLength(1);
  });

  test('does not match COLOR variable with same name', async () => {
    const collection = {
      id: 'col-1',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-1', name: 'Mode 1' }],
      defaultModeId: 'mode-1',
      variableIds: ['var-color'],
    };
    mockCollections.push(collection);

    // A COLOR variable with the same name should NOT be reused for FLOAT
    const colorVar = {
      id: 'var-color',
      name: 'spacing-4',
      resolvedType: 'COLOR',
      variableCollectionId: 'col-1',
      setValueForMode: () => {},
    };
    mockVariables.push(colorVar);

    const result = await findOrCreateFloatVariable('--spacing-4', 16);

    expect(result).not.toBe(colorVar);
    expect(result.resolvedType).toBe('FLOAT');
    expect(createdVariables).toHaveLength(1);
  });
});
