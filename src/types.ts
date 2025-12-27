export interface BoxModel {
  top: number | string;
  right: number | string;
  bottom: number | string;
  left: number | string;
}

export interface NodeData {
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
  
  // Layout processing flags (set by preprocessor)
  buttonCenterAlign?: boolean;
  flexContainerWithMargin?: boolean;
  
  // Figma layout alignment (set by preprocessor)
  primaryAxisAlignItems?: "MIN" | "CENTER" | "MAX" | "SPACE_BETWEEN";
  counterAxisAlignItems?: "MIN" | "CENTER" | "MAX";
  
  // Figma auto-layout configuration (set by preprocessor)
  figmaLayoutMode?: 'VERTICAL' | 'HORIZONTAL' | 'NONE';
  figmaPrimaryAxisSizingMode?: 'AUTO' | 'FIXED';
  figmaCounterAxisSizingMode?: 'AUTO' | 'FIXED';
  figmaLayoutWrap?: 'NO_WRAP' | 'WRAP';
  figmaItemSpacing?: number;
  figmaCounterAxisSpacing?: number;
  
  // Font processing (set by preprocessor)
  fontFallbackChain?: string[];
  
  // Text properties
  text?: string;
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
  type: 'PSEUDO_BEFORE' | 'PSEUDO_AFTER';
  content: string;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  backgroundColor?: string;
  width?: number;
  height?: number;
  position?: string;
  display?: string;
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