/**
 * @fileoverview Utility functions for Rosetta Stone plugin
 * @module @rosetta/utils
 */

export { isTransparent, parseColor } from './color';
export { setDebugTargets, addDebugTargets, clearDebugTargets, debugNode, debugNodeFlow, debugComparison } from './debug';
export { getFontStyle, parseFontFallbackChain } from './font';
export { parseLinearGradient, parseRadialGradient } from './gradient';
export { isPositiveNumber, toNumber } from './number';
export { removeUndefinedProperties } from './object';
export { PerformanceLogger } from './performance';
export type { PerformanceMetrics } from './performance';
export { safeExecute, retryOnce } from './safe-execute';
export { parseBoxShadow, parseTextShadow } from './shadow';
export { validateColor, validateOpacity, validateDisplay, validateBorderStyle, validateTextAlign, validateFontWeight } from './validation';
export { needsNeutralWrapper, hasLayoutContext, hasPositioningContext, hasComplexStyling, createNeutralWrapper } from './wrapper';
