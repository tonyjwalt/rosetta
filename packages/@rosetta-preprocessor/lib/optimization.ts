/**
 * Data Optimization Module
 * 
 * DESIGN PRINCIPLE: Transform and optimize node data for efficient Figma rendering
 * 
 * This module is responsible for:
 * - CSS margin collapse according to browser standards
 * - Adjacent text node merging for cleaner layer structure
 * - Pseudo-element processing (::before, ::after)
 * - Image data optimization and placeholder generation
 * - Node normalization (margin-to-padding conversion)
 * - Layer name generation for meaningful Figma layers
 * - Layout optimization and unnecessary wrapper removal
 */

import type { NodeData, BoxModel } from '@rosetta/types';
import { toNumber, isTransparent, isPositiveNumber } from '@rosetta/utils';
import { PLACEHOLDER_COLORS, TEXT } from '@rosetta/constants';
import { calculateLayoutConfig } from './layout-rules';
import { applyLayoutDefaults } from './layout';

// === MAIN OPTIMIZATION FUNCTIONS ===

export function collapseMargins(node: NodeData): NodeData {
  if (!node.children) {
    return node;
  }
  
  const processedChildren = [...node.children];
  
  // 1. Handle sibling margin collapse
  for (let i = 0; i < processedChildren.length - 1; i++) {
    const current = processedChildren[i];
    const next = processedChildren[i + 1];
    
    if (current.margin && next.margin) {
      const currentBottom = toNumber(current.margin.bottom || 0);
      const nextTop = toNumber(next.margin.top || 0);
      
      if (currentBottom > 0 && nextTop > 0) {
        const collapsedMargin = Math.max(currentBottom, nextTop);
        
        current.margin = { ...current.margin };
        next.margin = { ...next.margin };
        
        if (currentBottom >= nextTop) {
          current.margin.bottom = collapsedMargin;
          next.margin.top = 0;
        } else {
          current.margin.bottom = 0;
          next.margin.top = collapsedMargin;
        }
      }
    }
  }
  
  // 2. Handle parent-child margin collapse (only if no padding/border/flex)
  if (processedChildren.length > 0 && node.margin && canCollapseMargins(node)) {
    // Top margin collapse with first child
    const firstChild = processedChildren[0];
    if (firstChild.margin) {
      const parentTop = toNumber(node.margin.top || 0);
      const childTop = toNumber(firstChild.margin.top || 0);
      
      if (parentTop > 0 && childTop > 0) {
        const collapsedMargin = Math.max(parentTop, childTop);
        
        node.margin = { ...node.margin };
        firstChild.margin = { ...firstChild.margin };
        
        if (parentTop >= childTop) {
          node.margin.top = collapsedMargin;
          firstChild.margin.top = 0;
        } else {
          node.margin.top = 0;
          firstChild.margin.top = collapsedMargin;
        }
      }
    }
    
    // Bottom margin collapse with last child
    const lastChild = processedChildren[processedChildren.length - 1];
    if (lastChild.margin) {
      const parentBottom = toNumber(node.margin.bottom || 0);
      const childBottom = toNumber(lastChild.margin.bottom || 0);
      
      if (parentBottom > 0 && childBottom > 0) {
        const collapsedMargin = Math.max(parentBottom, childBottom);
        
        node.margin = { ...node.margin };
        lastChild.margin = { ...lastChild.margin };
        
        if (parentBottom >= childBottom) {
          node.margin.bottom = collapsedMargin;
          lastChild.margin.bottom = 0;
        } else {
          node.margin.bottom = 0;
          lastChild.margin.bottom = collapsedMargin;
        }
      }
    }
  }
  
  // 3. Process children recursively
  const recursiveChildren = processedChildren.map(child => collapseMargins(child));
  
  return { ...node, children: recursiveChildren };
}



export function mergeAdjacentTextNodes(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    if (node.children) {
      node.children = node.children.map(child => mergeAdjacentTextNodes(child));
    }
    return node;
  }
  
  // Don't merge text nodes in grid containers - they need to maintain individual positions
  if (node.display === 'grid') {
    return {
      ...node,
      children: node.children.map(child => mergeAdjacentTextNodes(child))
    };
  }
  
  const mergedChildren: NodeData[] = [];
  let i = 0;
  
  while (i < node.children.length) {
    const current = node.children[i];
    
    if (isTextNode(current)) {
      const mergeGroup = [current];
      let j = i + 1;
      
      while (j < node.children.length && canMergeTextNodes(current, node.children[j])) {
        mergeGroup.push(node.children[j]);
        j++;
      }
      
      if (mergeGroup.length > 1) {
        const mergedNode = createMergedTextNode(mergeGroup);
        mergedChildren.push(mergeAdjacentTextNodes(mergedNode));
      } else {
        mergedChildren.push(mergeAdjacentTextNodes(current));
      }
      
      i = j;
    } else {
      mergedChildren.push(mergeAdjacentTextNodes(current));
      i++;
    }
  }
  
  return { ...node, children: mergedChildren };
}



export function processPseudoElements(node: NodeData): NodeData {
  const processed = { ...node };
  
  if (processed.pseudoElements && processed.pseudoElements.length > 0) {
    const pseudoChildren: NodeData[] = [];
    
    const beforeElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_BEFORE');
    beforeElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    if (processed.children) {
      pseudoChildren.push(...processed.children);
    }
    
    const afterElements = processed.pseudoElements.filter(p => p.type === 'PSEUDO_AFTER');
    afterElements.forEach(pseudo => {
      pseudoChildren.push(createPseudoNode(pseudo));
    });
    
    processed.children = pseudoChildren;
    delete processed.pseudoElements;
  }
  
  if (processed.children) {
    processed.children = processed.children.map(child => processPseudoElements(child));
  }
  
  return processed;
}



export function optimizeImages(node: NodeData): NodeData {
  const processed = { ...node };
  
  if (processed.imageData) {
    processed.tag = 'IMAGE_RECTANGLE';
    processed.imageSrc = processed.imageData.src;
    processed.imageAlt = processed.imageData.alt;
    processed.imagePlaceholderColor = PLACEHOLDER_COLORS.IMAGE;
    delete processed.imageData;
  }
  
  if (processed.backgroundImage && processed.backgroundImage.includes('url(')) {
    const urlMatch = processed.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
    if (urlMatch) {
      processed.backgroundImageSrc = urlMatch[1];
      processed.backgroundImagePlaceholderColor = PLACEHOLDER_COLORS.BACKGROUND_IMAGE;
      if (!processed.tag || processed.tag === 'DIV') {
        processed.tag = 'BACKGROUND_IMAGE';
      }
    }
  }
  
  if (processed.tag === 'SVG') {
    if (isTransparent(processed.backgroundColor || '')) {
      processed.backgroundColor = PLACEHOLDER_COLORS.SVG;
      processed.figmaPlaceholder = true;
    }
  }
  
  if (processed.children) {
    processed.children = processed.children.map(child => optimizeImages(child));
  }
  
  return processed;
}



export function normalizeNode(node: NodeData): NodeData {
  let normalizedNode = { ...node };
  
  const margin = node.margin;
  const hasMargin = margin && (margin.top || margin.right || margin.bottom || margin.left);
  
  if (hasMargin) {
    const nodeWithoutMargin = {
      ...normalizedNode,
      x: 0,
      y: 0
    };
    
    delete nodeWithoutMargin.margin;
    
    if (nodeWithoutMargin.children) {
      nodeWithoutMargin.children = nodeWithoutMargin.children.map(child => normalizeNode(child));
    }
    
    const wrapper: NodeData = {
      tag: `${node.tag || 'DIV'}_WRAPPER`,
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
      backgroundColor: 'rgba(0, 0, 0, 0)',
      display: 'block',
      padding: margin,
      parentDisplay: node.parentDisplay,
      widthCSS: node.widthCSS,
      heightCSS: node.heightCSS,
      flexGrow: node.flexGrow,
      flexShrink: node.flexShrink,
      children: [nodeWithoutMargin]
    };
    
    // Inherit appropriate display type and text alignment from wrapped element
    if (node.display === 'inline-block') {
      wrapper.display = 'inline-block';
    } else if (node.display === 'flex' || node.display === 'grid' || node.display === 'table' || node.display === 'list-item') {
      wrapper.display = 'block';
    }
    
    if (node.textAlign) {
      wrapper.textAlign = node.textAlign;
    }
    
    // Inherit overflow behavior from wrapped element
    wrapper.clipsContent = node.clipsContent;
    
    // Apply layout defaults to wrapper (including textAlign -> counterAxisAlignItems conversion)
    applyLayoutDefaults(wrapper);
    
    const layoutConfig = calculateLayoutConfig(wrapper);
    wrapper.figmaLayoutMode = layoutConfig.layoutMode;
    wrapper.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
    wrapper.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
    wrapper.figmaLayoutWrap = layoutConfig.layoutWrap;
    wrapper.figmaItemSpacing = layoutConfig.itemSpacing;
    wrapper.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
    // Inherit sizing behavior from wrapped child
    wrapper.figmaLayoutSizingVertical = nodeWithoutMargin.figmaLayoutSizingVertical || layoutConfig.figmaLayoutSizingVertical;
    wrapper.figmaLayoutSizingHorizontal = nodeWithoutMargin.figmaLayoutSizingHorizontal || layoutConfig.figmaLayoutSizingHorizontal;
    wrapper.figmaLayoutAlign = nodeWithoutMargin.figmaLayoutAlign || layoutConfig.figmaLayoutAlign;
    wrapper.figmaLayoutGrow = nodeWithoutMargin.figmaLayoutGrow || layoutConfig.figmaLayoutGrow;
    
    
    return wrapper;
  }
  
  if (normalizedNode.children) {
    normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
  }
  
  return normalizedNode;
}

// === LAYER NAME GENERATION ===

export function generateLayerNames(node: NodeData): NodeData {
  const named = { ...node };
  
  if (!named.name) {
    named.name = generateNodeName(named);
  }
  
  if (named.children) {
    named.children = named.children.map(child => generateLayerNames(child));
  }
  
  return named;
}

export function generateNodeName(node: NodeData): string {
  if (node.text) {
    const text = node.text.trim();
    if (text.length > TEXT.TRUNCATION_LENGTH) {
      return text.substring(0, TEXT.TRUNCATION_LENGTH) + '...';
    }
    return text || 'Text';
  }
  
  if (node.display === 'flex') {
    const direction = node.flexDirection === 'column' ? 'Column' : 'Row';
    return `${direction} Container`;
  }

  if (node.display === 'grid') {
    return `Grid Container`;
  }
  
  if (node.tag === 'BUTTON') return 'Button';
  if (node.tag === 'IMAGE_RECTANGLE') {
    const baseName = node.imageAlt || 'Image';
    return node.imageSrc ? `${baseName} (${node.imageSrc})` : baseName;
  }
  if (node.tag === 'SVG') return 'SVG Element';
  if (node.tag?.includes('_WRAPPER')) return 'Wrapper';
  if (node.isGridItem) return `Grid Item`;
  if (node.backgroundColor && !isTransparent(node.backgroundColor)) return 'Background';
  if (isPositiveNumber(node.borderWidth)) return 'Border Box';
  
  return node.tag || 'Container';
}



export function optimizeLayout(node: NodeData, isRoot: boolean = false): NodeData {
  if (isRoot) {
    if (node.children) {
      node.children = node.children.map(child => optimizeLayout(child, false));
    }
    return node;
  }
  
  if (node.children) {
    node.children = node.children.map(child => optimizeLayout(child, false));
  }
  
  if (canFlattenNode(node)) {
    const child = node.children![0];
    return {
      ...child,
      x: toNumber(child.x) + toNumber(node.x),
      y: toNumber(child.y) + toNumber(node.y),
      parentDisplay: node.parentDisplay
    };
  }
  
  return node;
}

// === HELPER FUNCTIONS ===

function isTextNode(node: NodeData): boolean {
  return !!(node.text && node.text.trim());
}

function canMergeTextNodes(node1: NodeData, node2: NodeData): boolean {
  if (!isTextNode(node1) || !isTextNode(node2)) return false;
  if (node1.children?.length || node2.children?.length) return false;
  if (node1.isPositioned || node2.isPositioned) return false;
  
  const textProperties = [
    'color', 'fontSize', 'fontFamily', 'fontStyle', 'fontWeight',
    'textAlign', 'lineHeight', 'letterSpacing', 'textDecoration', 'textTransform'
  ] as const;
  
  for (const prop of textProperties) {
    if (node1[prop] !== node2[prop]) return false;
  }
  
  const visualProperties = [
    'backgroundColor', 'borderWidth', 'borderColor', 'borderStyle',
    'borderRadius', 'opacity', 'boxShadow', 'textShadow'
  ] as const;
  
  for (const prop of visualProperties) {
    if (node1[prop] !== node2[prop]) return false;
  }
  
  if (node1.display !== node2.display ||
      node1.position !== node2.position ||
      node1.zIndex !== node2.zIndex) return false;
  
  if (node1.x !== node2.x || node1.y !== node2.y ||
      node1.width !== node2.width || node1.height !== node2.height) return false;
  
  if (!areBoxModelsEqual(node1.padding, node2.padding) ||
      !areBoxModelsEqual(node1.margin, node2.margin)) return false;
  
  return true;
}

function createMergedTextNode(nodes: NodeData[]): NodeData {
  const first = nodes[0];
  const mergedText = nodes.map(node => node.text || '').join('');
  
  return {
    ...first,
    text: mergedText,
    name: generateNodeName({ ...first, text: mergedText })
  };
}

function createPseudoNode(pseudo: any): NodeData {
  const node: NodeData = {
    ...pseudo,
    text: pseudo.content === '\\"' ? '"' : pseudo.content,
    display: pseudo.display || 'inline',
    position: pseudo.position || 'static',
    isPositioned: pseudo.position === 'absolute',
    positioningContext: pseudo.position || 'static',
    widthCSS: pseudo.widthCSS || 'auto',
    heightCSS: pseudo.heightCSS || 'auto',
    borderRadius: pseudo.borderRadius || 0,
    x: 0,
    y: 0
  };
  
  // Preserve original CSS positioning values for unit conversion pipeline
  if (pseudo.top !== undefined) {
    node.top = pseudo.top;
    node.cssTop = toNumber(pseudo.top);
  }
  if (pseudo.left !== undefined) {
    node.left = pseudo.left;
    node.cssLeft = toNumber(pseudo.left);
  }
  if (pseudo.right !== undefined) {
    node.right = pseudo.right;
    node.cssRight = toNumber(pseudo.right);
  }
  if (pseudo.bottom !== undefined) {
    node.bottom = pseudo.bottom;
    node.cssBottom = toNumber(pseudo.bottom);
  }
  
  return node;
}

function canFlattenNode(node: NodeData): boolean {
  if (!node.children || node.children.length !== 1) return false;
  if (node.parentDisplay === 'flex') return false;
  if (node.display === 'flex') return false;
  if (node.display === 'table' || node.display === 'table-row' || node.display === 'table-cell' ||
      node.display === 'table-header-group' || node.display === 'table-row-group' || node.display === 'table-footer-group') return false;
  if (node.position === 'absolute' || node.position === 'relative') return false;
  if (hasVisualProperties(node)) return false;
  if (node.tag?.includes('_WRAPPER')) return false;
  if (node.text) return false;
  
  return true;
}

function hasVisualProperties(node: NodeData): boolean {
  return !!(node.backgroundColor && !isTransparent(node.backgroundColor)) ||
         isPositiveNumber(node.borderWidth) ||
         !!(node.boxShadow) ||
         !!(node.opacity && node.opacity < 1) ||
         isPositiveNumber(node.borderRadius) ||
         !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left)) ||
         !!(node.imageSrc) ||
         !!(node.backgroundImageSrc) ||
         !!(node.svgContent);
}

function areBoxModelsEqual(box1?: BoxModel, box2?: BoxModel): boolean {
  if (!box1 && !box2) return true;
  if (!box1 || !box2) return false;
  
  return box1.top === box2.top &&
         box1.right === box2.right &&
         box1.bottom === box2.bottom &&
         box1.left === box2.left;
}

function canCollapseMargins(node: NodeData): boolean {
  // Margin collapse is blocked by:
  // - Padding on the parent
  // - Border on the parent
  // - Flex or grid containers
  // - Positioned elements
  
  if (node.padding && (toNumber(node.padding.top) > 0 || toNumber(node.padding.bottom) > 0)) return false;
  if (isPositiveNumber(node.borderWidth)) return false;
  if (node.display === 'flex' || node.display === 'grid') return false;
  if (node.position === 'absolute' || node.position === 'relative' || node.position === 'fixed') return false;
  
  return true;
}


// === ALIGN-SELF WRAPPER ===

/**
 * Figma Alignment Wrapper Pattern
 * 
 * CSS `align-self` on a flex child doesn't map to any single Figma property.
 * Figma's `layoutAlign` on a child only works in limited cases and doesn't
 * reliably produce right/center alignment.
 * 
 * Instead, we use a wrapper pattern:
 * 1. The original node becomes a full-width container (FILL)
 * 2. counterAxisAlignItems is set on it (MIN/CENTER/MAX)
 * 3. The original children are grouped into a fixed-width child inside
 * 
 * This mirrors how a Figma designer would achieve the same effect manually.
 * 
 * Only applies when alignSelf is a non-default value (not auto/stretch/flex-start).
 * flex-start is the default in a column parent, so no wrapper needed.
 */
export function applyAlignSelfWrappers(node: NodeData): NodeData {
  // Recurse into children first
  if (node.children) {
    node = { ...node, children: node.children.map(child => applyAlignSelfWrappers(child)) };
  }

  // Only process flex column containers that have children with alignSelf
  if (!node.children || node.figmaLayoutMode !== 'VERTICAL') {
    return node;
  }

  const newChildren = node.children.map(child => {
    if (!needsAlignSelfWrapper(child)) return child;

    const alignment = mapAlignSelfToCounterAxis(child.alignSelf!);
    return createAlignmentWrapper(child, alignment);
  });

  return { ...node, children: newChildren };
}

function needsAlignSelfWrapper(node: NodeData): boolean {
  const alignSelf = node.alignSelf;
  if (!alignSelf) return false;
  // Only skip stretch/auto — these are default behavior, no wrapper needed
  // Note: extractor already filters 'auto', so it won't appear here
  if (alignSelf === 'auto' || alignSelf === 'stretch') {
    return false;
  }
  return true;
}

function mapAlignSelfToCounterAxis(alignSelf: string): 'MIN' | 'CENTER' | 'MAX' {
  switch (alignSelf) {
    case 'flex-end':
    case 'end':
      return 'MAX';
    case 'center':
      return 'CENTER';
    default:
      return 'MIN';
  }
}

function createAlignmentWrapper(node: NodeData, alignment: 'MIN' | 'CENTER' | 'MAX'): NodeData {
  // The inner group gets the original node's content and dimensions
  const innerGroup: NodeData = {
    ...node,
    // Remove alignSelf — it's been handled by the wrapper
    alignSelf: undefined,
    // Inner group uses its original computed width (FIXED sizing)
    // Must explicitly set to prevent Figma defaulting to FILL in auto-layout parent
    figmaLayoutSizingHorizontal: 'FIXED',
    figmaLayoutAlign: undefined,
    figmaLayoutGrow: undefined,
    // Set widthCSS to pixel value to prevent FlexSizingCommand from overriding to FILL
    // (FlexSizingCommand fires on display:flex + widthCSS:auto)
    widthCSS: `${toNumber(node.width)}px`,
  };

  // Clean up properties that shouldn't be on the inner group
  delete innerGroup.figmaLayoutAlign;
  delete innerGroup.figmaLayoutGrow;

  // The wrapper stretches full width and uses counterAxisAlignItems to position the inner group
  const wrapper: NodeData = {
    nodeId: node.nodeId ? `${node.nodeId}-align-wrapper` : undefined,
    tag: 'DIV',
    display: 'flex',
    flexDirection: 'column',
    // Wrapper stretches to fill parent width
    figmaLayoutMode: 'VERTICAL',
    figmaLayoutSizingHorizontal: 'FILL',
    figmaLayoutSizingVertical: 'HUG',
    figmaLayoutAlign: 'STRETCH',
    // This is the key: counter-axis alignment positions the inner group
    counterAxisAlignItems: alignment,
    // Transparent, no spacing, no padding — purely structural
    backgroundColor: 'rgba(0, 0, 0, 0)',
    width: node.width,
    height: node.height,
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    parentDisplay: node.parentDisplay,
    parentFlexDirection: node.parentFlexDirection,
    parentAlignItems: node.parentAlignItems,
    children: [innerGroup],
  };

  return wrapper;
}
