import { NodeData } from './types';
import { isTransparent } from './utils';

/**
 * Normalizes the root data before processing
 * @param rootData - The raw root node data from JSON
 * @returns Normalized root data ready for processing
 */
export function normalizeData(rootData: NodeData): NodeData {
  const withParentDisplay = addParentDisplayStyle(rootData);
  const collapsed = collapseMargins(withParentDisplay);
  const normalized = normalizeNode(collapsed);
  const optimized = optimizeLayout(normalized, true);
  return pruneInvisibleNodes(optimized);
}

// ============================================================================
// SUPPORT FUNCTIONS
// ============================================================================

/**
 * Adds parent display style to each node
 * @param node - The node to process
 * @param parentDisplay - The parent's display style
 * @returns Node with parentDisplay field added
 */
function addParentDisplayStyle(node: NodeData, parentDisplay?: string): NodeData {
  const nodeWithParent = { ...node, parentDisplay };
  
  if (node.children) {
    nodeWithParent.children = node.children.map(child => 
      addParentDisplayStyle(child, node.display || 'block')
    );
  }
  
  return nodeWithParent;
}

/**
 * Optimizes layout by flattening unnecessary nesting
 * @param node - The node to optimize
 * @returns Optimized node with flattened structure
 */
function optimizeLayout(node: NodeData, isRoot: boolean = false): NodeData {
  // Don't flatten the root node
  if (isRoot) {
    // Only recursively optimize children for root
    if (node.children) {
      node.children = node.children.map(child => optimizeLayout(child, false));
    }
    return node;
  }
  
  // First, recursively optimize children
  if (node.children) {
    node.children = node.children.map(child => optimizeLayout(child, false));
  }
  
  // Check if this node can be flattened
  if (canFlattenNode(node)) {
    const child = node.children![0];
    // Merge parent properties into child where appropriate
    return {
      ...child,
      x: (child.x || 0) + (node.x || 0),
      y: (child.y || 0) + (node.y || 0),
      parentDisplay: node.parentDisplay // Preserve parent context
    };
  }
  
  return node;
}

/**
 * Determines if a node can be safely flattened
 * @param node - The node to check
 * @returns True if node can be flattened
 */
function canFlattenNode(node: NodeData): boolean {

  // Must have exactly one child
  if (!node.children || node.children.length !== 1) {
    return false;
  }
  
  // Don't flatten if parent is flex (this node is a flex item)
  if (node.parentDisplay === 'flex') return false;
  
  // Don't flatten if node creates layout context
  if (node.display === 'flex') return false;
  
  // Don't flatten if has positioning
  if (node.position === 'absolute' || node.position === 'relative') return false;
  
  // Don't flatten if has visual properties
  if (hasVisualProperties(node)) return false;
  
  // Don't flatten wrapper nodes (they handle margins)
  if (node.type?.includes('_WRAPPER')) return false;
  
  // Don't flatten if node has text content
  if (node.text) return false;
  
  return true;
}

/**
 * Checks if a node has visual properties that make it meaningful
 * @param node - The node to check
 * @returns True if node has visual properties
 */
function hasVisualProperties(node: NodeData): boolean {
  return !!(node.backgroundColor && !isTransparent(node.backgroundColor)) ||
         !!(node.borderWidth && node.borderWidth > 0) ||
         !!(node.boxShadow) ||
         !!(node.opacity && node.opacity < 1) ||
         !!(node.borderRadius && node.borderRadius > 0) ||
         !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left));
}

/**
 * Removes invisible nodes that don't contribute to the layout
 * @param node - The node to process
 * @returns Node with invisible children removed
 */
function pruneInvisibleNodes(node: NodeData): NodeData {
  // Check if this node is invisible
  const isInvisible = (
    (node.width === 0 || node.height === 0) &&
    isTransparent(node.backgroundColor || '') &&
    (!node.borderWidth || node.borderWidth === 0) &&
    (!node.children || node.children.length === 0) &&
    !node.text
  );
  
  // If this node is invisible, return null (will be filtered out)
  if (isInvisible) {
    return null as any;
  }
  
  // Recursively process children and filter out null results
  if (node.children) {
    const processedChildren = node.children
      .map(child => pruneInvisibleNodes(child))
      .filter(child => child !== null);
    
    return { ...node, children: processedChildren };
  }
  
  return node;
}

/**
 * Handles margin collapse between adjacent elements
 * @param node - The node to process for margin collapse
 * @returns Node with collapsed margins
 */
function collapseMargins(node: NodeData): NodeData {
  if (!node.children || node.children.length < 2) {
    // Recursively process children
    if (node.children) {
      node.children = node.children.map(child => collapseMargins(child));
    }
    return node;
  }
  
  const processedChildren = [...node.children];
  
  // Process adjacent pairs for vertical margin collapse
  for (let i = 0; i < processedChildren.length - 1; i++) {
    const current = processedChildren[i];
    const next = processedChildren[i + 1];
    
    if (current.margin && next.margin) {
      const currentBottom = current.margin.bottom || 0;
      const nextTop = next.margin.top || 0;
      
      if (currentBottom > 0 && nextTop > 0) {
        // Collapse margins - use larger value
        const collapsedMargin = Math.max(currentBottom, nextTop);
        
        // Set the larger margin and zero out the smaller one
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
  
  // Recursively process children
  processedChildren.forEach(child => collapseMargins(child));
  
  return { ...node, children: processedChildren };
}

/**
 * Recursively normalizes a node and its children
 * @param node - The node to normalize
 * @returns Normalized node
 */
function normalizeNode(node: NodeData): NodeData {
  let normalizedNode = { ...node };
  
  // Check if node has margins that need to be wrapped
  const margin = node.margin;
  const hasMargin = margin && (margin.top || margin.right || margin.bottom || margin.left);
  
  if (hasMargin) {
    // Create wrapper node for margins
    const wrapper: NodeData = {
      type: `${node.type || 'DIV'}_WRAPPER`,
      x: node.x,
      y: node.y,
      width: node.width,
      height: node.height,
      backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent
      display: 'block',
      padding: margin, // Convert margin to wrapper padding
      parentDisplay: node.parentDisplay,
      heightCSS: 'auto',
      widthCSS: 'auto',
      children: [normalizedNode]
    };
    
    // Remove margin from original node and adjust positioning
    normalizedNode = {
      ...normalizedNode,
      margin: { top: 0, right: 0, bottom: 0, left: 0 }, // Set to 0 so they aren't counted
      x: 0, // Reset position since it's now relative to wrapper
      y: 0
    };
    
    // Recursively normalize children
    if (normalizedNode.children) {
      normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
    }
    
    return wrapper;
  }
  
  // Recursively normalize children if no wrapper needed
  if (normalizedNode.children) {
    normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
  }
  
  return normalizedNode;
}