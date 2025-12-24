export interface BoxModel {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface NodeData {
  type?: string;
  name?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  
  // Original CSS width/height values
  widthCSS?: string;
  heightCSS?: string;
  
  // Background & Visual
  backgroundColor?: string;
  borderRadius?: number;
  opacity?: number;
  
  // Border properties
  borderWidth?: number;
  borderColor?: string;
  borderStyle?: string;
  
  // Box model
  padding?: BoxModel;
  margin?: BoxModel;
  
  // Width constraints
  minWidth?: number | null;
  maxWidth?: number | null;
  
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
  
  // Flexbox properties
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  flexGrow?: number;
  flexShrink?: number;
  gap?: number;
  
  // Box sizing and overflow
  boxSizing?: string;
  overflow?: string;
  clipsContent?: boolean;
  
  // Effects
  boxShadow?: string | null;
  textShadow?: string | null;
  transform?: string | null;
  
  // Text properties
  text?: string;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: string;
  textAlign?: string;
  lineHeight?: string;
  letterSpacing?: number;
  textDecoration?: string;
  textTransform?: string;
  
  children?: NodeData[];
}