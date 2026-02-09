import { SemanticElementInfo, ElementDefinition, NodeData } from './types';
import { getElementDefaults } from './html-defaults';
import { generateSemanticName, handleDuplicateNames } from './semantic-naming';
import { applyAccessibilityPreservation } from './accessibility-processor';

// HTML5 Element Registry
const ELEMENT_REGISTRY: Record<string, ElementDefinition> = {
  // Structural Elements
  'HEADER': { category: 'structural', elementType: 'header' },
  'NAV': { category: 'structural', elementType: 'nav' },
  'MAIN': { category: 'structural', elementType: 'main' },
  'SECTION': { category: 'structural', elementType: 'section' },
  'ARTICLE': { category: 'structural', elementType: 'article' },
  'ASIDE': { category: 'structural', elementType: 'aside' },
  'FOOTER': { category: 'structural', elementType: 'footer' },
  
  // Content Elements
  'P': { category: 'content', elementType: 'paragraph' },
  'H1': { category: 'content', elementType: 'heading' },
  'H2': { category: 'content', elementType: 'heading' },
  'H3': { category: 'content', elementType: 'heading' },
  'H4': { category: 'content', elementType: 'heading' },
  'H5': { category: 'content', elementType: 'heading' },
  'H6': { category: 'content', elementType: 'heading' },
  'UL': { category: 'content', elementType: 'list' },
  'OL': { category: 'content', elementType: 'list' },
  'LI': { category: 'content', elementType: 'list-item' },
  'BLOCKQUOTE': { category: 'content', elementType: 'blockquote' },
  'PRE': { category: 'content', elementType: 'preformatted' },
  'CODE': { category: 'content', elementType: 'code' },
  
  // Interactive Elements
  'BUTTON': { category: 'interactive', elementType: 'button' },
  'INPUT': { category: 'interactive', elementType: 'input' },
  'SELECT': { category: 'interactive', elementType: 'select' },
  'TEXTAREA': { category: 'interactive', elementType: 'textarea' },
  'FORM': { category: 'interactive', elementType: 'form' },
  'LABEL': { category: 'interactive', elementType: 'label' },
  
  // Media Elements
  'IMG': { category: 'media', elementType: 'image' },
  'VIDEO': { category: 'media', elementType: 'video' },
  'AUDIO': { category: 'media', elementType: 'audio' },
  'CANVAS': { category: 'media', elementType: 'canvas' },
  'SVG': { category: 'media', elementType: 'svg' },
  'PICTURE': { category: 'media', elementType: 'picture' },
};

// Generic element fallbacks
const GENERIC_FALLBACKS: Record<string, ElementDefinition> = {
  'DIV': { category: 'structural', elementType: 'generic-container' },
  'SPAN': { category: 'content', elementType: 'generic-inline' },
};

/**
 * Recognizes semantic information for an HTML element
 */
export function recognizeSemanticElement(element: any): SemanticElementInfo {
  const tagName = element.tagName?.toUpperCase();
  
  // Check element registry first
  const elementDef = ELEMENT_REGISTRY[tagName];
  if (elementDef) {
    const result: SemanticElementInfo = {
      category: elementDef.category,
      elementType: elementDef.elementType,
    };
    
    // Add heading level for h1-h6 elements
    if (elementDef.elementType === 'heading') {
      const level = parseInt(tagName.charAt(1));
      if (level >= 1 && level <= 6) {
        result.headingLevel = level;
      }
    }
    
    return result;
  }
  
  // Check generic fallbacks
  const fallback = GENERIC_FALLBACKS[tagName];
  if (fallback) {
    return {
      category: fallback.category,
      elementType: fallback.elementType,
    };
  }
  
  // Default fallback for unknown elements
  return {
    category: 'structural',
    elementType: 'unknown',
  };
}

/**
 * Applies browser default styles to a node based on its HTML tag
 */
export function applyElementDefaults(nodeData: NodeData, tagName: string): NodeData {
  const defaults = getElementDefaults(tagName);
  
  // Apply defaults only if the property is not already set
  const result = { ...nodeData };
  
  // Apply default properties, preserving existing values
  Object.keys(defaults).forEach(key => {
    if (result[key as keyof NodeData] === undefined) {
      (result as any)[key] = defaults[key as keyof NodeData];
    }
  });
  
  return result;
}

/**
 * Applies semantic layer naming to a node based on its HTML tag and content
 */
export function applySemanticNaming(nodeData: NodeData, tagName: string): NodeData {
  const result = { ...nodeData };
  
  // Generate semantic name if no name is already set
  if (!result.name) {
    result.name = generateSemanticName(tagName.toLowerCase(), nodeData);
  }
  
  return result;
}

/**
 * Applies accessibility preservation to a node based on its HTML tag
 */
export function applySemanticAccessibility(nodeData: NodeData, tagName: string): NodeData {
  return applyAccessibilityPreservation(nodeData, tagName);
}

/**
 * Processes semantic naming for a collection of nodes, handling duplicates
 */
export function processSemanticNaming(nodes: NodeData[]): NodeData[] {
  // Extract names and generate unique names
  const names = nodes.map(node => node.name || 'Unnamed');
  const uniqueNames = handleDuplicateNames(names);
  
  // Apply unique names back to nodes
  return nodes.map((node, index) => ({
    ...node,
    name: uniqueNames[index]
  }));
}