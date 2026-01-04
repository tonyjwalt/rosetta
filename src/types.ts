export interface BoxModel {
  top: number | string;
  right: number | string;
  bottom: number | string;
  left: number | string;
}

export interface NodeData {
  nodeId?: string;
  type?: string;
  name?: string;
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  
  // Original CSS width/height values
  widthCSS?: string;
  heightCSS?: string;
  
  // Background & Visual
  backgroundColor?: string;
  borderRadius?: number | string;
  opacity?: number;
  
  // Border properties
  borderWidth?: number | string;
  borderColor?: string;
  borderStyle?: string;
  dashPattern?: number[]; // Processed dash pattern for Figma
  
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
  flexWrap?: string;
  flexGrow?: number;
  flexShrink?: number;
  gap?: number | string;
  
  // Parent flexbox context (for flex children)
  parentFlexDirection?: string;
  parentAlignItems?: string;
  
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
  figmaLayoutSizingHorizontal?: 'HUG' | 'FILL';
  figmaLayoutAlign?: 'STRETCH';
  figmaLayoutGrow?: number;
  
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
  content?: string; // For pseudo-elements converted to nodes
  color?: string;
  fontSize?: number | string;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: string;
  lineHeight?: string | number;
  lineHeightFigma?: { value: number; unit: 'PIXELS' | 'PERCENT' }; // Processed line height for Figma
  textAlignFigma?: 'LEFT' | 'CENTER' | 'RIGHT'; // Processed text alignment for Figma
  letterSpacing?: number | string;
  textDecoration?: string;
  textDecorationFigma?: 'UNDERLINE' | 'STRIKETHROUGH'; // Processed text decoration for Figma
  textTransform?: string;
  
  // Pseudo-elements
  pseudoElements?: PseudoElement[];
  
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

export interface UIMessage {
  type: 'draw-json' | 'show-extractor';
  jsonStr?: string;
}

export interface ProcessingResult {
  success: boolean;
  nodesCreated: number;
  errorCount: number;
  processingTime?: number;
  mockNodes?: any; // For dry-run mode
  preprocessed?: NodeData; // For E2E testing
}

// Semantic Element Recognition Types
export type SemanticCategory = 'structural' | 'content' | 'interactive' | 'media';

export interface SemanticElementInfo {
  category: SemanticCategory;
  elementType: string;
  headingLevel?: number; // For h1-h6 elements
}

export interface ElementDefinition {
  category: SemanticCategory;
  elementType: string;
  defaultProperties?: Partial<NodeData>;
}

// Accessibility Preservation Types
export interface AccessibilityMetadata {
  [key: string]: string | number | boolean;
}

export interface AccessibilityRelationship {
  type: 'label-for' | 'aria-labelledby' | 'aria-describedby';
  from: number; // Index in nodes array
  to: number;   // Index in nodes array
  attribute: string;
  value: string;
}

export interface AccessibilityPreservationResult {
  relationships: AccessibilityRelationship[];
}