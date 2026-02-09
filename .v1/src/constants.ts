/**
 * Constants - Centralized configuration values
 * 
 * All hardcoded values used throughout the preprocessor and node-factory
 * are defined here for easy maintenance and customization.
 */

// Placeholder colors for different element types
export const PLACEHOLDER_COLORS = {
  IMAGE: 'rgb(204, 204, 204)',           // Gray placeholder for images
  BACKGROUND_IMAGE: 'rgb(230, 230, 230)', // Light gray for background images
  SVG: 'rgb(243, 243, 255)'             // Light blue for SVG elements
} as const;

// Border dash pattern calculations
export const DASH_PATTERNS = {
  DASHED: {
    DASH_MULTIPLIER: 3,  // dash length = 3x border width
    GAP_MULTIPLIER: 2,   // gap = 2x border width
    MIN_DASH: 3,         // minimum dash length
    MIN_GAP: 2           // minimum gap length
  },
  DOTTED: {
    DOT_MULTIPLIER: 1,   // dot = 1x border width
    GAP_MULTIPLIER: 1,   // gap = 1x border width
    MIN_SIZE: 1          // minimum dot/gap size
  },
  DOUBLE: {
    LINE_MULTIPLIER: 1,  // line = 1x border width
    GAP_MULTIPLIER: 2,   // final gap = 2x border width
    MIN_LINE: 1,         // minimum line length
    MIN_GAP: 2           // minimum gap length
  }
} as const;

// Text and layout constants
export const TEXT = {
  TRUNCATION_LENGTH: 20,     // Max characters before truncating layer names
  DEFAULT_LINE_HEIGHT: 120   // Default line height percentage
} as const;

// Unit conversion constants
export const UNIT_CONVERSION = {
  PT_TO_PX: 96 / 72,        // Points to pixels (1pt = 1/72 inch, 96 DPI)
  PC_TO_PX: 16,             // Picas to pixels (1pc = 12pt = 16px)
  IN_TO_PX: 96,             // Inches to pixels (1in = 96px at 96 DPI)
  CM_TO_PX: 96 / 2.54,      // Centimeters to pixels (1cm = 1/2.54 inch)
  MM_TO_PX: 96 / 25.4       // Millimeters to pixels (1mm = 1/25.4 inch)
} as const;

// Default dimension fallbacks
export const DIMENSIONS = {
  DEFAULT_WIDTH: 100,
  DEFAULT_HEIGHT: 100,
  DEFAULT_POSITION: 0,
  DEFAULT_BORDER_RADIUS: 0,
  DEFAULT_GAP: 0
} as const;

// Bounds validation limits
export const BOUNDS = {
  MIN_DIMENSION: 1,        // Minimum width/height (1px)
  MAX_DIMENSION: 10000,    // Maximum width/height (10,000px)
  MIN_POSITION: -50000,    // Minimum x/y coordinate
  MAX_POSITION: 50000,     // Maximum x/y coordinate
  MIN_FONT_SIZE: 1,        // Minimum font size (1px)
  MAX_FONT_SIZE: 500       // Maximum font size (500px)
} as const;

// Property validation fallbacks
export const VALIDATION = {
  COLORS: {
    DEFAULT: '#000000',      // Default text color
    BACKGROUND: 'rgba(0, 0, 0, 0)', // Default transparent background
    BORDER: '#000000'        // Default border color
  },
  OPACITY: {
    MIN: 0,
    MAX: 1,
    DEFAULT: 1
  },
  DISPLAY_VALUES: ['block', 'flex', 'inline', 'inline-block', 'grid', 'none'],
  BORDER_STYLES: ['solid', 'dashed', 'dotted', 'double', 'none', 'hidden'],
  TEXT_ALIGN_VALUES: ['left', 'center', 'right', 'justify', 'start', 'end'],
  FONT_WEIGHTS: ['100', '200', '300', '400', '500', '600', '700', '800', '900', 'normal', 'bold']
} as const;