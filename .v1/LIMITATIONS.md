# Plugin Limitations

This document outlines known limitations of the JSON to Layers Figma plugin due to Figma API constraints.

## Text Decoration Limitations

**Underline & Strikethrough Styling:**
- ✅ Basic underline and strikethrough support
- ❌ Custom underline/strikethrough colors (uses default text color)
- ❌ Custom underline/strikethrough thickness
- ❌ Custom underline/strikethrough styles (solid, dashed, dotted)
- ❌ Custom underline offset positioning

**Workaround:** Manually adjust underline/strikethrough appearance in Figma UI after import.

## Border Limitations

**Border Styles:**
- ✅ Solid borders
- ✅ Basic dashed borders (simple 5px pattern)
- ❌ Custom dash patterns
- ❌ Dotted borders
- ❌ Double borders
- ❌ Groove, ridge, inset, outset styles

## Font Limitations

**Font Loading:**
- ❌ Real-time font availability checking during preprocessing
- ❌ Automatic font fallback resolution
- ❌ Custom font loading from external sources

**Current Behavior:** Plugin attempts to load fonts and falls back to Inter Regular if unavailable.

## Layout Limitations

**Flex Item Crushing:**
- ❌ Flex items with `flex-grow` may appear crushed (smaller than their content) in constrained containers
- **Root Cause**: Figma API limitation where auto-layout parents don't recalculate when children have minimum size constraints
- **Technical Details**: Items get correct `layoutSizingVertical: HUG` + `layoutGrow: 1` but parent containers don't resize to accommodate content needs
- **Matches CSS Behavior**: `flex-shrink: 1` allows items to shrink below content size when space is insufficient
- **Workaround**: Users can manually adjust crushed items in Figma by changing sizing or adjusting parent container

**CSS Grid:**
- ❌ CSS Grid layout support (not yet implemented)
- ✅ Flexbox layouts fully supported

**Absolute Positioning:**
- ❌ Complex absolute positioning (not yet implemented)
- ✅ Basic positioning support

## Visual Effects Limitations

**Transforms:**
- ❌ CSS transform property support
- ❌ Rotation, scale, skew effects

**Filters:**
- ❌ CSS filter effects (blur, brightness, contrast, etc.)

## Background Limitations

**Background Images:**
- ❌ Background image support (not yet implemented)
- ✅ Solid background colors

**Gradients:**
- ❌ CSS gradient backgrounds (not yet implemented)

## Animation Limitations

**Transitions & Animations:**
- ❌ CSS transition support
- ❌ CSS animation support
- ❌ Keyframe animations

## General API Constraints

These limitations exist due to Figma Plugin API restrictions, not implementation gaps:

1. **Text decoration styling** - API only supports basic UNDERLINE/STRIKETHROUGH
2. **Border complexity** - Limited border style options in Figma
3. **Font querying** - No API to check font availability before loading
4. **Transform effects** - Limited transformation support in Figma nodes

## Future Improvements

Some limitations may be addressed in future versions through:
- Custom shape generation for complex borders
- Separate elements for advanced text decorations
- Enhanced preprocessing for better font handling
- Component-based solutions for repeated patterns