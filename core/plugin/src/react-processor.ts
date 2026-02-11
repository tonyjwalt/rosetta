/// <reference types="@figma/plugin-typings" />

/**
 * React-Aware Processor - JSX Mode Processing Pipeline
 * Handles component-aware node creation with Figma Component instantiation.
 */

import type { NodeData, ProcessingResult, ComponentMappingConfig } from '@rosetta/types';
import { ComponentRegistry, serializeForVariant } from '@rosetta/react';
import { processData } from './core-processor';
import { preprocessData, errorReporter } from '@rosetta/preprocessor';
import {
  createFrame,
  applyLayout,
  addTextNode,
  applyExternalLayout,
  createContainerNode
} from '@rosetta/node-factory';
import {
  PostProcessingQueue,
  ComponentInstanceCommand,
  PositioningCommand,
  SizingConstraintsCommand
} from '@rosetta/commands';
import { toNumber, safeExecute } from '@rosetta/utils';

// Default mapping config — loaded at build time or from user paste
import componentMappings from '../../../config/component-mappings.json';

const registry = new ComponentRegistry();
registry.load(componentMappings as ComponentMappingConfig);

const commandQueue = new PostProcessingQueue();

export async function processReactData(rootData: NodeData): Promise<ProcessingResult> {
  // If no React metadata at root level, fall back to standard pipeline
  if (!rootData.reactComponent) {
    return processData(rootData);
  }

  const startTime = Date.now();
  errorReporter.reset();
  commandQueue.clear();

  const normalizedData = preprocessData(rootData);
  resolveCollapseFlags(normalizedData);

  const mainFrame = await safeExecute(() => {
    const frame = figma.createFrame();
    frame.name = normalizedData.reactComponent?.displayName || "React Component";
    frame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
    frame.layoutMode = 'VERTICAL';
    frame.primaryAxisSizingMode = 'AUTO';
    frame.counterAxisSizingMode = 'FIXED';
    figma.currentPage.appendChild(frame);
    return frame;
  }, 'figma-api', 'Creating main React container');

  if (!mainFrame) {
    return { success: false, nodesCreated: 0, errorCount: 1, processingTime: Date.now() - startTime };
  }
  errorReporter.incrementNodesCreated();

  const summary = { total: 0, collapsed: 0, rendered: 0, unmapped: 0 };
  await processReactChildren(mainFrame, normalizedData, summary);
  await safeExecute(() => commandQueue.executeAll(), 'layout', 'Executing React post-processing');

  if (figma.viewport?.scrollAndZoomIntoView) {
    figma.viewport.scrollAndZoomIntoView([mainFrame]);
  }

  return {
    success: true,
    nodesCreated: errorReporter.getNodesCreated(),
    errorCount: errorReporter.getErrorCount(),
    processingTime: Date.now() - startTime,
    componentSummary: summary
  } as ProcessingResult & { componentSummary: typeof summary };
}

// Recursively resolve collapse flags using the registry
function resolveCollapseFlags(data: NodeData): void {
  if (data.reactComponent) {
    const mapping = registry.resolve(data.reactComponent.displayName);
    if (mapping) {
      data.reactComponent.collapseSubtree = mapping.collapse;
      data.reactComponent.fidgetComponentId = mapping.figmaComponentKey;
      data.isCollapsedComponent = mapping.collapse;
    }
  }
  if (data.children && !data.isCollapsedComponent) {
    for (const child of data.children) {
      resolveCollapseFlags(child);
    }
  }
}

async function processReactChildren(
  parentNode: FrameNode,
  parentData: NodeData,
  summary: { total: number; collapsed: number; rendered: number; unmapped: number }
): Promise<void> {
  if (!parentData.children) return;
  for (const child of parentData.children) {
    await drawReactNode(child, parentNode, parentData, summary);
  }
}

async function drawReactNode(
  data: NodeData,
  parentNode: FrameNode,
  parentData: NodeData,
  summary: { total: number; collapsed: number; rendered: number; unmapped: number }
): Promise<void> {
  if (data.reactComponent) {
    summary.total++;
  }

  // Collapsed component → try Figma Component instantiation
  if (data.isCollapsedComponent && data.reactComponent?.fidgetComponentId) {
    const instance = await createComponentInstance(data);
    if (instance) {
      parentNode.appendChild(instance);
      errorReporter.incrementNodesCreated();
      commandQueue.enqueue(new ComponentInstanceCommand(instance, data));
      summary.collapsed++;
      return; // Skip children — Figma Component provides the visual
    }
    // Fallback if import fails
    summary.unmapped++;
  } else if (data.reactComponent) {
    // Unmapped component — render layers with metadata annotation
    summary.rendered++;
  }

  // Standard layer creation (existing pipeline logic)
  const newNode = await safeExecute(async () => {
    const node = await createContainerNode(data);
    if (node.type === 'FRAME') {
      const styled = applyLayout(node as FrameNode, data);
      const withText = await addTextNode(styled, data);
      parentNode.appendChild(withText);
      const final = applyExternalLayout(withText, data) as FrameNode;

      // Annotate with React metadata
      if (data.reactComponent) {
        final.name = data.reactComponent.displayName;
        try {
          final.setPluginData('reactComponent', JSON.stringify({
            displayName: data.reactComponent.displayName,
            props: data.reactComponent.props,
            componentName: data.reactComponent.componentName
          }));
        } catch { /* plugin data not critical */ }
      }
      return final;
    }
    parentNode.appendChild(node);
    return node;
  }, 'figma-api', `Creating React node: ${data.reactComponent?.displayName || data.tag || 'unknown'}`);

  if (!newNode) return;
  errorReporter.incrementNodesCreated();

  if (newNode.type === 'FRAME' && data.children && !data.isCollapsedComponent) {
    await processReactChildren(newNode as FrameNode, data, summary);
  }
}

async function createComponentInstance(data: NodeData): Promise<InstanceNode | null> {
  const mapping = registry.resolve(data.reactComponent!.displayName);
  if (!mapping) return null;

  return await safeExecute(async () => {
    const component = await figma.importComponentByKeyAsync(mapping.figmaComponentKey);
    const instance = component.createInstance();

    // Apply variant selections from props
    if (mapping.variantMap && data.reactComponent) {
      const variants = serializeForVariant(
        data.reactComponent.props as Record<string, unknown>,
        mapping.variantMap
      );
      try {
        instance.setProperties(variants);
      } catch { /* variant mismatch is non-fatal */ }
    }

    // Apply DOM-extracted dimensions
    const w = toNumber(data.width) || 100;
    const h = toNumber(data.height) || 40;
    instance.resize(w, h);
    instance.x = toNumber(data.x) || 0;
    instance.y = toNumber(data.y) || 0;

    return instance;
  }, 'figma-api', `Importing Figma Component: ${mapping.figmaComponentKey}`);
}
