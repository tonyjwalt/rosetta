export interface BoxModel {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface NodeData {
  type?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  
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
  
  // Layout properties
  display?: string;
  position?: string;
  zIndex?: number;
  
  // Flexbox properties
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  gap?: number;
  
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