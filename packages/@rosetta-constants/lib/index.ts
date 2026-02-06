/**
 * @fileoverview Centralized configuration constants for Rosetta Stone plugin
 * @module @rosetta/constants
 */

/** Placeholder colors for elements without loaded images */
export const PLACEHOLDER_COLORS = {
  IMAGE: 'rgb(204, 204, 204)',
  BACKGROUND_IMAGE: 'rgb(230, 230, 230)',
  SVG: 'rgb(243, 243, 255)'
} as const;

/** Border dash pattern calculations */
export const DASH_PATTERNS = {
  DASHED: {
    DASH_MULTIPLIER: 3,
    GAP_MULTIPLIER: 2,
    MIN_DASH: 3,
    MIN_GAP: 2
  },
  DOTTED: {
    DOT_MULTIPLIER: 1,
    GAP_MULTIPLIER: 1,
    MIN_SIZE: 1
  },
  DOUBLE: {
    LINE_MULTIPLIER: 1,
    GAP_MULTIPLIER: 2,
    MIN_LINE: 1,
    MIN_GAP: 2
  }
} as const;

/** Text and layout constants */
export const TEXT = {
  TRUNCATION_LENGTH: 20,
  DEFAULT_LINE_HEIGHT: 120
} as const;

/** Unit conversion constants */
export const UNIT_CONVERSION = {
  PT_TO_PX: 96 / 72,
  PC_TO_PX: 16,
  IN_TO_PX: 96,
  CM_TO_PX: 96 / 2.54,
  MM_TO_PX: 96 / 25.4
} as const;

/** Default dimension fallbacks */
export const DIMENSIONS = {
  DEFAULT_WIDTH: 100,
  DEFAULT_HEIGHT: 100,
  DEFAULT_POSITION: 0,
  DEFAULT_BORDER_RADIUS: 0,
  DEFAULT_GAP: 0
} as const;

/** Bounds validation limits */
export const BOUNDS = {
  MIN_DIMENSION: 1,
  MAX_DIMENSION: 10000,
  MIN_POSITION: -50000,
  MAX_POSITION: 50000,
  MIN_FONT_SIZE: 1,
  MAX_FONT_SIZE: 500
} as const;

/** Property validation fallbacks */
export const VALIDATION = {
  COLORS: {
    DEFAULT: '#000000',
    BACKGROUND: 'rgba(0, 0, 0, 0)',
    BORDER: '#000000'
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
