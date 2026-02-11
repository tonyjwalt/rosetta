import type { ReactComponentMetadata, ComponentMappingConfig } from '@rosetta/types';
import { extractReactMetadata } from './fiber-extractor';

export function detectComponentBoundary(
  element: Element,
  parentComponentName: string | null
): ReactComponentMetadata | null {
  const metadata = extractReactMetadata(element);
  if (!metadata) return null;
  if (metadata.displayName === parentComponentName) return null;
  return metadata;
}

export function shouldCollapseSubtree(
  displayName: string,
  config: ComponentMappingConfig
): boolean {
  return config.mappings.some(m => {
    if (m.pattern === displayName) return m.collapse;
    try {
      return new RegExp(m.pattern).test(displayName) && m.collapse;
    } catch { return false; }
  });
}

export interface ComponentTreeNode {
  element: Element;
  metadata: ReactComponentMetadata | null;
  children: ComponentTreeNode[];
}

export function buildComponentTree(
  rootElement: Element,
  parentComponentName: string | null = null
): ComponentTreeNode {
  const metadata = detectComponentBoundary(rootElement, parentComponentName);
  const currentName = metadata?.displayName ?? parentComponentName;
  const children: ComponentTreeNode[] = [];
  for (const child of Array.from(rootElement.children)) {
    children.push(buildComponentTree(child, currentName));
  }
  return { element: rootElement, metadata, children };
}