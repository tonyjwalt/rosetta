# Scratchpad - Current Work Session
<!-- We use this file to align on the current work before implementing. -->
<!-- Only edit below this comment. -->

## What We're Working On
**Task**: Layout Mode Implementations  
**File**: `src/preprocessor/layout.ts` (move logic from node-factory)  
**Goal**: Implement direction-aware HUG/STRETCH logic for all 4 layout types (block, inline-block, flex, grid)

## The Problem
Currently: Smart sizing detection works in preprocessor, but business logic for HUG/STRETCH is in node-factory
Solution: Move ALL business logic to preprocessor - set `figmaLayoutSizingVertical/Horizontal` and `figmaLayoutAlign` properties for node-factory to apply directly

## The Flow
1. **Preprocessor calculates** → direction-aware HUG/STRETCH logic in `calculateFigmaLayoutConfig()`
2. **Set Figma properties** → `figmaLayoutSizingVertical/Horizontal`, `figmaLayoutAlign`, `figmaLayoutGrow`
3. **Node-factory applies** → Simple property assignment, no business logic
4. **Execution order preserved** → Still runs after `determineDisplayType()` and `determineSizingMode()`

## Implementation Plan
1. **Extend layout config functions** - Add direction-aware logic to `calculateFlexConfig()`, `calculateBlockConfig()`, etc.
2. **Add new Figma properties** - `figmaLayoutSizingVertical/Horizontal`, `figmaLayoutAlign`, `figmaLayoutGrow` to types
3. **Simplify node-factory** - Replace `applyExternalLayout()` with direct property application
4. **Maintain execution order** - Logic runs after `determineDisplayType()` and `determineSizingMode()`

## Current Status
- [x] Planning complete
- [x] Created centralized layout rules (`src/layout-rules.ts`)
- [x] Added new Figma properties to types
- [x] Integrate layout rules into preprocessor
- [x] Simplify node-factory implementation
- [x] Tests passing
- [x] Build successful

## Implementation Requirements

### Block Layout
- **Configuration**: `layoutMode: 'VERTICAL'`, width STRETCH, height HUG
- **Margin Collapse**: Pre-calculate `max(marginBottom, marginTop)` for `itemSpacing`
- **Overflow Handling**: Map `overflow: hidden` to `clipsContent: true`

### Inline-Block Layout  
- **Configuration**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`
- **Whitespace Conversion**: HTML gaps → explicit `itemSpacing` (~4px)
- **Anonymous Box Handling**: Wrap raw text in Text Layers

### Flexbox Layout Fixes
- **Direction-Aware Logic**: Map primary/counter axis to horizontal/vertical correctly
- **HUG vs STRETCH Detection**: Check parent context to determine behavior
- **Container Sizing Logic**: Use FILL when children need to grow
- **Cross-axis Alignment**: Handle `align-items: stretch` conflicts

### CSS Grid Layout Fixes
- **Space Distribution Algorithm**: Implement proper CSS Grid algorithm
- **minmax() Handling**: Use `layoutGrow` + `minWidth` strategy  
- **Avoid Blowout**: Don't replicate "min-width: auto" trap

## Centralized Layout Rules System ✅

Created `src/layout-rules.ts` with complete rule definitions:

```typescript
// All display types with CSS-compliant behavior:
LAYOUT_RULES = {
  block: {           // VERTICAL, width STRETCH, height HUG
    layoutMode: 'VERTICAL',
    getSizing: () => ({ layoutSizingHorizontal: 'STRETCH', layoutSizingVertical: 'HUG' })
  },
  'inline-block': {  // HORIZONTAL + WRAP, both HUG
    layoutMode: 'HORIZONTAL', layoutWrap: 'WRAP',
    getSizing: () => ({ layoutSizingHorizontal: 'HUG', layoutSizingVertical: 'HUG' })
  },
  flex: {            // Direction-aware with flex-grow support
    getSizing: (node) => {
      const isVertical = node.flexDirection === 'column';
      const hasFlexGrow = node.flexGrow > 0;
      // Returns appropriate HUG/STRETCH based on direction + flex-grow
    }
  },
  grid: {            // Always STRETCH with layoutGrow
    layoutMode: 'GRID',
    getSizing: () => ({ layoutAlign: 'STRETCH', layoutGrow: 1 })
  }
};

// Usage:
const config = calculateLayoutConfig(node);
node.figmaLayoutSizingVertical = config.layoutSizingVertical;
node.figmaLayoutSizingHorizontal = config.layoutSizingHorizontal;
```

## Success Criteria

**Phase 1.3 Complete When**:
- [x] Block layout: VERTICAL mode, proper width FILL, height HUG
- [x] Inline-block layout: HORIZONTAL mode, WRAP, baseline alignment  
- [x] Flexbox layout: Direction-aware HUG/FILL, no conflicts
- [x] Grid layout: Space distribution, minmax handling
- [x] All layout modes work correctly in Figma
- [x] No HUG vs STRETCH conflicts
- [x] Comprehensive test coverage
- [x] Build successful, no regressions

**🎉 PHASE 1.3 COMPLETE! 🎉**

---

*This file is for immediate work alignment and can be updated frequently during development*

## Next Steps

1. **Integrate layout rules into preprocessor** ✅ - Replace `calculateFigmaLayoutConfig()` with `calculateLayoutConfig()` from layout-rules
2. **Update preprocessor pipeline** - Call layout rules in `applyLayoutDefaults()`
3. **Simplify node-factory** - Replace complex `applyExternalLayout()` with simple property application
4. **Test integration** - Verify all 4 layout types work correctly
5. **Build and validate** - Ensure no regressions, all tests pass
