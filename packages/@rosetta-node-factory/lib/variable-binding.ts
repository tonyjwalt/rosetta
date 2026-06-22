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
  const collection = await findOrCreateCollection();

  const variables = await figma.variables.getLocalVariablesAsync('COLOR');
  const existing = variables.find(v => v.name === name && v.variableCollectionId === collection.id);
  if (existing) return existing;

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
