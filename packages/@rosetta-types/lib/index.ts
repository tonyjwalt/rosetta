/**
 * @fileoverview Core type definitions for Rosetta Stone plugin
 * @module @rosetta/types
 */

export interface BoxModel {
  top: number | string;
  right: number | string;
  bottom: number | string;
  left: number | string;
}

export interface NodeData {
  nodeId?: string;
  tag?: string;
  name?: string;
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  
  /** Original CSS width/height values */
  widthCSS?: string;
  heightCSS?: string;
  
  // Background & Visual
  backgroundColor?: string;
  borderRadius?: number | string;
  opacity?: number;
  
  // Border properties
  borderWidth?: number | string;
  borderTopWidth?: number;
  borderRightWidth?: number;
  borderBottomWidth?: number;
  borderLeftWidth?: number;
  borderColor?: string;
  borderStyle?: string;
  dashPattern?: number[];
  
  // Box model
  padding?: BoxModel;
  margin?: BoxModel;
  
  // Width constraints
  minWidth?: number | string | null;
  maxWidth?: number | string | null;
  
  // Layout properties
  display?: string;
  position?: string;
  zIndex?: number;
  parentDisplay?: string;
  parentChildCount?: number;
  float?: string;
  
  // Position offsets
  top?: number | string;
  right?: number | string;
  bottom?: number | string;
  left?: number | string;
  
  // Preserved CSS positioning properties (set by preprocessor)
  cssTop?: number;
  cssRight?: number;
  cssBottom?: number;
  cssLeft?: number;
  
  // Positioning context (set by preprocessor)
  isPositioned?: boolean;
  positioningContext?: 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
  computedX?: number;
  computedY?: number;
  
  // Flexbox properties
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  alignSelf?: string;
  flexWrap?: string;
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: string;
  gap?: number | string;
  
  // Parent flexbox context (for flex children)
  parentFlexDirection?: string;
  parentAlignItems?: string;
  parentJustifyContent?: string;
  siblingHasFlexGrow?: boolean;
  
  // Grid properties
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridTemplateAreas?: string;
  gridGap?: number | string;
  gridColumnGap?: number | string;
  gridRowGap?: number | string;
  gridColumn?: string;
  gridRow?: string;
  gridArea?: string;
  
  // Figma grid layout properties (processed)
  figmaGridMinWidth?: number;
  figmaGridLayoutGrow?: number;
  figmaGridAutoFit?: boolean;
  isGridItem?: boolean;
  
  // Box sizing and overflow
  boxSizing?: string;
  overflow?: string;
  clipsContent?: boolean;
  
  // Effects
  boxShadow?: string | null;
  textShadow?: string | null;
  transform?: string | null;
  
  // Background image
  backgroundImage?: string | null;
  
  // Text alignment (applies to containers and text)
  textAlign?: string;
  
  // Image data
  imageData?: ImageData;
  svgData?: SVGData;
  
  // Processed image fields
  imageSrc?: string;
  imageAlt?: string;
  backgroundImageSrc?: string;
  svgContent?: string;
  
  // Image placeholder colors (set by preprocessor)
  imagePlaceholderColor?: string;
  backgroundImagePlaceholderColor?: string;
  
  // Figma-specific metadata
  figmaPlaceholder?: boolean;
  
  // Neutral wrapper flag (prevents position normalization)
  isNeutralWrapper?: boolean;
  
  // Layout processing flags (set by preprocessor)
  buttonCenterAlign?: boolean;
  flexContainerWithMargin?: boolean;
  
  // Figma layout alignment (set by preprocessor)
  primaryAxisAlignItems?: "MIN" | "CENTER" | "MAX" | "SPACE_BETWEEN";
  counterAxisAlignItems?: "MIN" | "CENTER" | "MAX";
  
  // Figma auto-layout configuration (set by preprocessor)
  figmaLayoutMode?: 'VERTICAL' | 'HORIZONTAL' | 'NONE' | 'GRID';
  figmaPrimaryAxisSizingMode?: 'AUTO' | 'FIXED';
  figmaCounterAxisSizingMode?: 'AUTO' | 'FIXED';
  figmaLayoutWrap?: 'NO_WRAP' | 'WRAP';
  figmaItemSpacing?: number;
  figmaCounterAxisSpacing?: number;
  
  // Figma layout sizing (set by preprocessor)
  figmaLayoutSizingVertical?: 'HUG' | 'FILL';
  figmaLayoutSizingHorizontal?: 'HUG' | 'FILL' | 'FIXED';
  figmaLayoutAlign?: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'INHERIT';
  figmaLayoutGrow?: number;
  figmaMinWidth?: number;
  
  // Figma grid-specific spacing (set by preprocessor)
  figmaGridColumnGap?: number;
  figmaGridRowGap?: number;
  
  // Font processing (set by preprocessor)
  fontFallbackChain?: string[];
  
  // Accessibility properties
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-expanded'?: string;
  'aria-hidden'?: string;
  role?: string;
  alt?: string;
  title?: string;
  longdesc?: string;
  for?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  tabindex?: number;
  
  // Accessibility metadata (processed)
  accessibilityMetadata?: AccessibilityMetadata;
  headingLevel?: number;
  semanticRole?: string;
  
  // Form properties
  placeholder?: string;
  value?: string;
  
  // Text properties
  text?: string;
  content?: string;
  color?: string;
  fontSize?: number | string;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: string;
  lineHeight?: string | number;
  lineHeightFigma?: { value: number; unit: 'PIXELS' | 'PERCENT' };
  textAlignFigma?: 'LEFT' | 'CENTER' | 'RIGHT';
  letterSpacing?: number | string;
  textDecoration?: string;
  textDecorationFigma?: 'UNDERLINE' | 'STRIKETHROUGH';
  textTransform?: string;
  
  // Pseudo-elements
  pseudoElements?: PseudoElement[];

  /** CSS variable references mapping property names to variable names (e.g. { "color": "--primary" }) */
  cssVariables?: Record<string, string>;

  // React component metadata (present when node is a component boundary)
  reactComponent?: ReactComponentMetadata;
  /** Whether this node was generated from a collapsed component */
  isCollapsedComponent?: boolean;
  
  children?: NodeData[];
}

export interface PseudoElement {
  nodeId?: string;
  type: 'PSEUDO_BEFORE' | 'PSEUDO_AFTER';
  content: string;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  backgroundColor?: string;
  borderRadius?: number;
  width?: number;
  height?: number;
  widthCSS?: string;
  heightCSS?: string;
  position?: string;
  display?: string;
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
}

export interface ImageData {
  src: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  loading: 'loaded' | 'loading' | 'error';
}

export interface SVGData {
  content: string;
  viewBox: string;
  width: number | string;
  height: number | string;
}

// ─── Extraction Mode ───

export type ExtractionMode = 'html' | 'jsx';

// ─── React Component Metadata ───

/** React component metadata attached to a NodeData node */
export interface ReactComponentMetadata {
  displayName: string;
  componentName: string;
  packageName: string;
  props: Record<string, unknown>;
  state: Record<string, unknown>;
  isFidgetComponent: boolean;
  fidgetComponentId?: string;
  collapseSubtree: boolean;
}

/** Static analysis data from determine-react-component */
export interface StaticComponentInfo {
  exportNames: string[];
  reactImports: string[];
  isComponent: boolean;
  isHook: boolean;
  jsxUsages: JsxUsage[];
  propTypes: string[];
}

export interface JsxUsage {
  identifier: string;
  startLine: number;
  endLine: number;
  inlineStyling: InlineStyling[];
}

export interface InlineStyling {
  name: string;
  value: string;
}

/** Component mapping registry entry */
export interface ComponentMapping {
  pattern: string;
  figmaComponentKey: string;
  variantMap?: Record<string, string>;
  collapse: boolean;
}

/** Component mapping registry config */
export interface ComponentMappingConfig {
  version: string;
  mappings: ComponentMapping[];
  fallbackBehavior: 'render-layers' | 'skip';
}

// ─── Messages ───

export interface UIMessage {
  type: 'draw-json' | 'show-extractor' | 'set-mode' | 'close';
  jsonStr?: string;
  mode?: ExtractionMode;
}

export interface ProcessingResult {
  success: boolean;
  nodesCreated: number;
  errorCount: number;
  processingTime?: number;
  nodeId?: string;
  variablesSummary?: { total: number; existing: number; created: number } | null;
  mockNodes?: unknown;
  preprocessed?: NodeData;
}

export type SemanticCategory = 'structural' | 'content' | 'interactive' | 'media';

export interface SemanticElementInfo {
  category: SemanticCategory;
  elementType: string;
  headingLevel?: number;
}

export interface ElementDefinition {
  category: SemanticCategory;
  elementType: string;
  defaultProperties?: Partial<NodeData>;
}

export interface AccessibilityMetadata {
  [key: string]: string | number | boolean;
}

export interface AccessibilityRelationship {
  type: 'label-for' | 'aria-labelledby' | 'aria-describedby';
  from: number;
  to: number;
  attribute: string;
  value: string;
}

export interface AccessibilityPreservationResult {
  relationships: AccessibilityRelationship[];
}
