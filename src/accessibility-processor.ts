import { NodeData, AccessibilityMetadata, AccessibilityRelationship, AccessibilityPreservationResult } from './types';

// Accessibility attributes to preserve
const ACCESSIBILITY_ATTRIBUTES = [
  'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-expanded', 'aria-hidden',
  'role', 'alt', 'title', 'longdesc', 'for', 'id', 'name', 'required', 'disabled', 
  'readonly', 'tabindex'
];

export function preserveAccessibilityMetadata(nodeData: NodeData): NodeData {
  const accessibilityMetadata: AccessibilityMetadata = {};
  
  for (const attr of ACCESSIBILITY_ATTRIBUTES) {
    if (nodeData[attr as keyof NodeData] !== undefined) {
      accessibilityMetadata[attr] = nodeData[attr as keyof NodeData] as string | number | boolean;
    }
  }
  
  return {
    ...nodeData,
    accessibilityMetadata
  };
}

export function preserveHeadingHierarchy(nodes: any[]): any[] {
  return nodes.map(node => {
    if (node.tagName && node.tagName.match(/^H[1-6]$/)) {
      const level = parseInt(node.tagName.charAt(1));
      return { ...node, headingLevel: level };
    }
    return node;
  });
}

export function preserveFormRelationships(nodes: any[]): AccessibilityPreservationResult {
  const relationships: AccessibilityRelationship[] = [];
  
  // Create id to index mapping
  const idToIndex = new Map<string, number>();
  nodes.forEach((node, index) => {
    if (node.id) {
      idToIndex.set(node.id, index);
    }
  });
  
  // Find relationships
  nodes.forEach((node, fromIndex) => {
    // Label for relationships
    if (node.for && idToIndex.has(node.for)) {
      relationships.push({
        type: 'label-for',
        from: fromIndex,
        to: idToIndex.get(node.for)!,
        attribute: 'for',
        value: node.for
      });
    }
    
    // ARIA labelledby relationships
    if (node['aria-labelledby'] && idToIndex.has(node['aria-labelledby'])) {
      relationships.push({
        type: 'aria-labelledby',
        from: fromIndex,
        to: idToIndex.get(node['aria-labelledby'])!,
        attribute: 'aria-labelledby',
        value: node['aria-labelledby']
      });
    }
  });
  
  return { relationships };
}

export function applyAccessibilityPreservation(nodeData: NodeData, tagName: string): NodeData {
  let result = preserveAccessibilityMetadata(nodeData);
  
  // Add semantic role based on tag name
  if (tagName === 'BUTTON') {
    result.semanticRole = 'button';
  } else if (tagName.match(/^H[1-6]$/)) {
    result.semanticRole = 'heading';
    result.headingLevel = parseInt(tagName.charAt(1));
  }
  
  return result;
}