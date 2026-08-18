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
    } as unknown as VariableCollection;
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
    } as unknown as Variable;
    mockVariables.push(existingVar);

    const result = await findOrCreateColorVariable('--my-red', { r: 1, g: 0, b: 0 });

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
  });
});

describe('findOrCreateColorVariable - cross-collection search', () => {
  test('binds to existing variable in a different collection', async () => {
    const designSystemCollection = {
      id: 'design-system-col',
      name: 'Fidget Design System',
      modes: [{ modeId: 'mode-ds', name: 'Default' }],
      defaultModeId: 'mode-ds',
      variableIds: ['var-ds-primary'],
    };
    mockCollections.push(designSystemCollection);

    const existingVar = {
      id: 'var-ds-primary',
      name: 'color-primary',
      resolvedType: 'COLOR',
      variableCollectionId: 'design-system-col',
      setValueForMode: () => {},
    } as unknown as Variable;
    mockVariables.push(existingVar);

    const result = await findOrCreateColorVariable('--color-primary', { r: 0, g: 0.5, b: 1 });

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
  });

  test('case-sensitive: --Color-Primary does NOT match color-primary', async () => {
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
      name: 'color-primary',
      resolvedType: 'COLOR',
      variableCollectionId: 'ds-col',
      setValueForMode: () => {},
    };
    mockVariables.push(existingVar);

    const result = await findOrCreateColorVariable('--Color-Primary', { r: 1, g: 0, b: 0 });

    expect(result).not.toBe(existingVar);
    expect(result.name).toBe('Color-Primary');
    expect(createdVariables).toHaveLength(1);
  });

  test('no duplicate created in Rosetta Imports when match exists in another collection', async () => {
    const rosettaCollection = {
      id: 'rosetta-col',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-r', name: 'Mode 1' }],
      defaultModeId: 'mode-r',
      variableIds: [],
    };
    mockCollections.push(rosettaCollection);

    const otherCollection = {
      id: 'other-col',
      name: 'Brand Colors',
      modes: [{ modeId: 'mode-b', name: 'Default' }],
      defaultModeId: 'mode-b',
      variableIds: ['var-brand'],
    };
    mockCollections.push(otherCollection);

    const existingVar = {
      id: 'var-brand',
      name: 'brand-blue',
      resolvedType: 'COLOR',
      variableCollectionId: 'other-col',
      setValueForMode: () => {},
    } as unknown as Variable;
    mockVariables.push(existingVar);

    const result = await findOrCreateColorVariable('--brand-blue', { r: 0, g: 0, b: 1 });

    expect(result).toBe(existingVar);
    expect(createdVariables).toHaveLength(0);
    // Verify no variable was created in Rosetta Imports
    const rosettaVars = mockVariables.filter(v => v.variableCollectionId === 'rosetta-col');
    expect(rosettaVars).toHaveLength(0);
  });

  test('falls back to create in Rosetta Imports when no match exists anywhere', async () => {
    const rosettaCollection = {
      id: 'rosetta-col',
      name: 'Rosetta Imports',
      modes: [{ modeId: 'mode-r', name: 'Mode 1' }],
      defaultModeId: 'mode-r',
      variableIds: [],
    };
    mockCollections.push(rosettaCollection);

    const result = await findOrCreateColorVariable('--new-color', { r: 0.5, g: 0.5, b: 0.5 });

    expect(result.name).toBe('new-color');
    expect(result.variableCollectionId).toBe('rosetta-col');
    expect(createdVariables).toHaveLength(1);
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
