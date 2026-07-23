/// <reference types="@figma/plugin-typings" />

import type { NodeData } from '@rosetta/types';

const COLLECTION_NAME = 'Rosetta Imports';

export async function findOrCreateCollection(): Promise<VariableCollection> {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const existing = collections.find(c => c.name === COLLECTION_NAME);
  if (existing) return existing;
  return figma.variables.createVariableCollection(COLLECTION_NAME);
}

export async function findOrCreateColorVariable(cssVarName: string, color: RGB): Promise<Variable> {
  const name = cssVarName.replace(/^--/, '');

  const variables = await figma.variables.getLocalVariablesAsync('COLOR');
  const existing = variables.find(v => v.name === name);
  if (existing) return existing;

  const collection = await findOrCreateCollection();
  const variable = figma.variables.createVariable(name, collection, 'COLOR');
  variable.setValueForMode(collection.defaultModeId, color);
  return variable;
}

export async function bindTextFillToVariable(textNode: Pick<TextNode, 'fills'>, data: Pick<NodeData, 'color' | 'cssVariables'>): Promise<void> {
  if (!data.cssVariables?.color) return;

  const fills = textNode.fills;
  if (fills === figma.mixed || !fills.length) return;

  const fill = fills[0] as SolidPaint;
  if (fill.type !== 'SOLID') return;

  const variable = await findOrCreateColorVariable(data.cssVariables.color, fill.color);
  const boundPaint = figma.variables.setBoundVariableForPaint(fill, 'color', variable);
  textNode.fills = [boundPaint];
}

// === DATA-DRIVEN DISPATCHER ===

type PaintBindingEntry = {
  type: 'COLOR';
  target: 'fills';
};

type BindingEntry = PaintBindingEntry;

const BINDING_CONFIG: Record<string, BindingEntry> = {
  color:           { type: 'COLOR', target: 'fills' },
  backgroundColor: { type: 'COLOR', target: 'fills' },
};

const TEXT_BINDINGS = ['color'] as const;
const FRAME_BINDINGS = ['backgroundColor'] as const;

async function bindPaintFill(node: { fills: readonly Paint[] | typeof figma.mixed }, cssVarName: string): Promise<void> {
  const fills = node.fills;
  if (fills === figma.mixed || !fills.length) return;

  const fill = fills[0] as SolidPaint;
  if (fill.type !== 'SOLID') return;

  const variable = await findOrCreateColorVariable(cssVarName, fill.color);
  const boundPaint = figma.variables.setBoundVariableForPaint(fill, 'color', variable);
  node.fills = [boundPaint];
}

export async function bindVariables(node: { fills: readonly Paint[] | typeof figma.mixed }, data: Pick<NodeData, 'cssVariables' | 'color' | 'backgroundColor'>, nodeType?: 'TEXT' | 'FRAME'): Promise<void> {
  if (!data.cssVariables) return;

  // Determine which properties to bind based on node type
  let propsToCheck: string[];
  if (nodeType === 'TEXT') {
    propsToCheck = [...TEXT_BINDINGS];
  } else if (nodeType === 'FRAME') {
    propsToCheck = [...FRAME_BINDINGS];
  } else {
    // Legacy: bind all (backwards-compatible for callers that don't pass nodeType)
    propsToCheck = Object.keys(BINDING_CONFIG);
  }

  for (const prop of propsToCheck) {
    const cssVarName = data.cssVariables[prop];
    if (!cssVarName) continue;

    const config = BINDING_CONFIG[prop];
    if (config.type === 'COLOR') {
      await bindPaintFill(node, cssVarName);
    }
  }
}
