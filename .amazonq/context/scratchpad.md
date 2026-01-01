# Node-72 Pseudo Element Issue Analysis

## Problem Summary
Node-72 is a pseudo element (::after) that should have:
1. ✅ **Border radius** - FIXED: Added to extractor
2. ❌ **Explicit width/height** (20px x 20px) - Still being collapsed to HUG
3. ✅ **Parent wrapper clipping** - FIXED: Wrapper inherits clipsContent

## Current Status

### Fixed Issues
1. **Border Radius**: ✅ Extractor now captures `borderRadius` for pseudo elements
2. **Wrapper Clipping**: ✅ Wrapper now inherits `clipsContent` from wrapped element

### Remaining Issue
**Absolute Positioning Sizing Logic**: Node-72 still gets HUG sizing instead of FIXED despite having explicit `widthCSS: "20px"` and `heightCSS: "20px"`

## Root Cause Analysis

From debug output, Node-72 shows:
```json
{
  "widthCSS": "20px",
  "heightCSS": "20px", 
  "position": "absolute",
  "figmaLayoutSizingHorizontal": undefined, // Should be undefined (FIXED)
  "figmaLayoutSizingVertical": undefined,   // Should be undefined (FIXED)
  "figmaPrimaryAxisSizingMode": "FIXED",    // Correct
  "figmaCounterAxisSizingMode": "FIXED"     // Correct
}
```

**Issue**: Absolute positioned elements may be getting overridden by layout rules that force HUG sizing, ignoring the explicit CSS dimensions.

## Next Steps

**Investigate**: Layout rules for absolute positioned elements - they should respect explicit CSS dimensions and use FIXED sizing regardless of other layout constraints.

**Expected Fix**: Absolute positioned elements with explicit `widthCSS`/`heightCSS` should always use FIXED sizing and maintain their dimensions.