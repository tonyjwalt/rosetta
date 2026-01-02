import { NodeData, PseudoElement } from '../../src/types';

/**
 * Remove undefined properties from an object recursively
 */
function removeUndefinedProperties(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(removeUndefinedProperties);
  }
  
  if (typeof obj === 'object') {
    const cleaned: any = {};
    for (const key in obj) {
      if (obj[key] !== undefined) {
        cleaned[key] = removeUndefinedProperties(obj[key]);
      }
    }
    return cleaned;
  }
  
  return obj;
}

/**
 * Layout Snapshot - Captures sizing, positioning, and layout properties
 * Normalizes x/y to 0 to focus on layout logic rather than absolute positioning
 */
export function createLayoutSnapshot(data: NodeData): any {
  const snapshot = {
    nodeId: data.nodeId,
    type: data.type,
    display: data.display,
    width: data.width,
    height: data.height,
    minWidth: data.minWidth,
    maxWidth: data.maxWidth,
    
    // Layout properties
    flexDirection: data.flexDirection,
    justifyContent: data.justifyContent,
    alignItems: data.alignItems,
    flexWrap: data.flexWrap,
    flexGrow: data.flexGrow,
    flexShrink: data.flexShrink,
    gap: data.gap,
    
    // Grid properties
    gridTemplateColumns: data.gridTemplateColumns,
    gridTemplateRows: data.gridTemplateRows,
    gridColumn: data.gridColumn,
    gridRow: data.gridRow,
    figmaGridMinWidth: data.figmaGridMinWidth,
    figmaGridAutoFit: data.figmaGridAutoFit,
    
    // Figma layout configuration
    figmaLayoutMode: data.figmaLayoutMode,
    figmaLayoutSizingVertical: data.figmaLayoutSizingVertical,
    figmaLayoutSizingHorizontal: data.figmaLayoutSizingHorizontal,
    figmaLayoutGrow: data.figmaLayoutGrow,
    figmaItemSpacing: data.figmaItemSpacing,
    
    // Box model (affects layout)
    padding: data.padding,
    margin: data.margin,
    
    // Normalized positioning (focus on layout, not absolute coords)
    x: 0,
    y: 0,
    
    children: data.children?.map(createLayoutSnapshot)
  };
  
  return removeUndefinedProperties(snapshot);
}

/**
 * Visual Snapshot - Captures colors, fonts, borders, and visual styling
 */
export function createVisualSnapshot(data: NodeData): any {
  const snapshot = {
    nodeId: data.nodeId,
    
    // Background and colors
    backgroundColor: data.backgroundColor,
    color: data.color,
    opacity: data.opacity,
    
    // Border styling
    borderColor: data.borderColor,
    borderStyle: data.borderStyle,
    borderWidth: data.borderWidth,
    borderRadius: data.borderRadius,
    dashPattern: data.dashPattern,
    
    // Typography
    fontSize: data.fontSize,
    fontFamily: data.fontFamily,
    fontWeight: data.fontWeight,
    fontStyle: data.fontStyle,
    lineHeight: data.lineHeight,
    lineHeightFigma: data.lineHeightFigma,
    letterSpacing: data.letterSpacing,
    textDecoration: data.textDecoration,
    textDecorationFigma: data.textDecorationFigma,
    textTransform: data.textTransform,
    
    // Effects
    boxShadow: data.boxShadow,
    textShadow: data.textShadow,
    transform: data.transform,
    
    // Images and backgrounds
    backgroundImage: data.backgroundImage,
    imagePlaceholderColor: data.imagePlaceholderColor,
    backgroundImagePlaceholderColor: data.backgroundImagePlaceholderColor,
    
    children: data.children?.map(createVisualSnapshot)
  };
  
  return removeUndefinedProperties(snapshot);
}

/**
 * Structure Snapshot - Captures DOM hierarchy, text content, and pseudo-elements
 */
export function createStructureSnapshot(data: NodeData): any {
  const snapshot = {
    nodeId: data.nodeId,
    type: data.type,
    name: data.name,
    
    // Content
    text: data.text,
    content: data.content,
    
    // Text alignment (structural property)
    textAlign: data.textAlign,
    textAlignFigma: data.textAlignFigma,
    
    // Pseudo-elements
    pseudoElements: data.pseudoElements?.map((pe: PseudoElement) => ({
      type: pe.type,
      content: pe.content,
      nodeId: pe.nodeId
    })),
    
    // Image structure (not visual properties)
    imageData: data.imageData ? {
      src: data.imageData.src,
      alt: data.imageData.alt,
      loading: data.imageData.loading
    } : undefined,
    
    svgData: data.svgData ? {
      viewBox: data.svgData.viewBox,
      width: data.svgData.width,
      height: data.svgData.height
    } : undefined,
    
    children: data.children?.map(createStructureSnapshot)
  };
  
  return removeUndefinedProperties(snapshot);
}