/// <reference types="@figma/plugin-typings" />

import type { NodeData } from '@rosetta/types';
import { incrementExisting, incrementCreated } from './variable-binding-stats';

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
  if (existing) {
    incrementExisting();
    return existing;
  }

  const collection = await findOrCreateCollection();
  const variable = figma.variables.createVariable(name, collection, 'COLOR');
  variable.setValueForMode(collection.defaultModeId, color);
  incrementCreated();
  return variable;
}

export async function findOrCreateFloatVariable(cssVarName: string, value: number): Promise<Variable> {
  const name = cssVarName.replace(/^--/, '');

  const variables = await figma.variables.getLocalVariablesAsync('FLOAT');
  const existing = variables.find(v => v.name === name);
  if (existing) {
    incrementExisting();
    return existing;
  }

  const collection = await findOrCreateCollection();
  const variable = figma.variables.createVariable(name, collection, 'FLOAT');
  variable.setValueForMode(collection.defaultModeId, value);
  incrementCreated();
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

type FloatBindingEntry = {
  type: 'FLOAT';
  fields: string[];
};

type BindingEntry = PaintBindingEntry | FloatBindingEntry;

const BINDING_CONFIG: Record<string, BindingEntry> = {
  color:           { type: 'COLOR', target: 'fills' },
  backgroundColor: { type: 'COLOR', target: 'fills' },
  padding:         { type: 'FLOAT', fields: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] },
  paddingTop:      { type: 'FLOAT', fields: ['paddingTop'] },
  paddingRight:    { type: 'FLOAT', fields: ['paddingRight'] },
  paddingBottom:   { type: 'FLOAT', fields: ['paddingBottom'] },
  paddingLeft:     { type: 'FLOAT', fields: ['paddingLeft'] },
  gap:             { type: 'FLOAT', fields: ['itemSpacing'] },
  fontSize:        { type: 'FLOAT', fields: ['fontSize'] },
  borderRadius:    { type: 'FLOAT', fields: ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] },
};

const TEXT_BINDINGS = ['color', 'fontSize'] as const;
const FRAME_BINDINGS = ['backgroundColor', 'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'gap', 'borderRadius'] as const;

async function bindPaintFill(node: { fills: readonly Paint[] | typeof figma.mixed }, cssVarName: string): Promise<void> {
  const fills = node.fills;
  if (fills === figma.mixed || !fills.length) return;

  const fill = fills[0] as SolidPaint;
  if (fill.type !== 'SOLID') return;

  const variable = await findOrCreateColorVariable(cssVarName, fill.color);
  const boundPaint = figma.variables.setBoundVariableForPaint(fill, 'color', variable);
  node.fills = [boundPaint];
}

async function bindFloatFields(node: { setBoundVariable(field: string, variable: Variable): void }, cssVarName: string, fields: string[], resolvedValue: number): Promise<void> {
  const variable = await findOrCreateFloatVariable(cssVarName, resolvedValue);
  for (const field of fields) {
    node.setBoundVariable(field, variable);
  }
}

export async function bindVariables(node: { fills: readonly Paint[] | typeof figma.mixed; setBoundVariable?(field: string, variable: Variable): void }, data: Pick<NodeData, 'cssVariables' | 'color' | 'backgroundColor' | 'padding' | 'figmaItemSpacing' | 'fontSize' | 'borderRadius'>, nodeType?: 'TEXT' | 'FRAME'): Promise<void> {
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

  // Resolve FLOAT values from data (not from node, which may not have layout applied yet)
  function resolveValue(prop: string, field: string): number {
    const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
    const valueMap: Record<string, number> = {
      paddingTop: (padding.top as number) || 0,
      paddingRight: (padding.right as number) || 0,
      paddingBottom: (padding.bottom as number) || 0,
      paddingLeft: (padding.left as number) || 0,
      itemSpacing: (data.figmaItemSpacing as number) || 0,
      fontSize: (data.fontSize as number) || 0,
      topLeftRadius: (data.borderRadius as number) || 0,
      topRightRadius: (data.borderRadius as number) || 0,
      bottomLeftRadius: (data.borderRadius as number) || 0,
      bottomRightRadius: (data.borderRadius as number) || 0,
    };
    return valueMap[field] ?? 0;
  }

  // For padding, individual sides override uniform
  const paddingSides = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const;
  const hasIndividualPadding = paddingSides.some(side => data.cssVariables![side]);

  for (const prop of propsToCheck) {
    const cssVarName = data.cssVariables[prop];
    if (!cssVarName) continue;

    const config = BINDING_CONFIG[prop];
    if (!config) continue;

    if (config.type === 'COLOR') {
      await bindPaintFill(node, cssVarName);
    } else if (config.type === 'FLOAT' && node.setBoundVariable) {
      // For uniform padding, only bind the sides that don't have individual overrides
      if (prop === 'padding' && hasIndividualPadding) {
        const fieldsToBindUniform = paddingSides.filter(side => !data.cssVariables![side]);
        if (fieldsToBindUniform.length > 0) {
          await bindFloatFields(node as any, cssVarName, fieldsToBindUniform, resolveValue(prop, fieldsToBindUniform[0]));
        }
      } else {
        const resolvedValue = resolveValue(prop, config.fields[0]);
        await bindFloatFields(node as any, cssVarName, config.fields, resolvedValue);
      }
    }
  }
}
