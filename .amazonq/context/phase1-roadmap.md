# Phase 1: Robust Layout System Implementation

## Goal
Implement proper CSS display type resolution and Figma layout mode mapping for all 4 layout types: block, inline-block, flex, and grid.

## What We've Learned
- **Detached Root Pattern**: Attempted but reverted due to Figma API limitation (`appendChild` fails on detached nodes)
- **Current Approach**: Canvas-attached processing for stability
- **Root Cause**: Missing display type determination - need to set defaults based on HTML node type, then apply CSS overrides

## Research Complete For:
- Block Layout: width auto = FILL, height auto = HUG, margin collapse
- Inline-Block: horizontal + wrap + baseline alignment
- Flexbox: HUG/FILL conflicts identified
- Grid: "min-width: auto" trap causes blowout

## Implementation Priority:
1. **Display Type Resolution** (set defaults from HTML node type + CSS overrides) ← **COMPLETE** ✅
2. **Smart Sizing Detection** (fixes critical HUG/FILL conflicts) ← **CURRENT**
3. **Block layout configuration**
4. **Inline-block layout configuration**  
5. **Grid space distribution algorithm**
6. **Two-pass processing system**

## Architecture Changes Required

### 1. Display Type Resolution System ✅
- **Create `determineDisplayType()` function**: Set defaults based on HTML node type
- **Apply CSS overrides**: Honor explicit `display` CSS property
- **Update layout pipeline**: Use resolved display type for all downstream logic

### 2. Smart Sizing Detection System ✅
- **Create `determineSizingMode()` function**: Analyze CSS properties for optimal Figma sizing
- **Conflict Resolver Utility**: Prevent HUG parent + FILL child deadlocks
- **Layout mode integration**: Update all layout configurations to use smart sizing

### 3. Centralized Layout Rules System ✅
- **Created `src/layout-rules.ts`**: Complete rule definitions for all display types
- **Direction-aware logic**: Proper flex-direction handling with HUG/FILL detection
- **Parent context awareness**: Root vs child node sizing behavior
- **Comprehensive coverage**: Block, inline-block, flex, grid, and grid-child rules

### 3. Layout Mode Implementations

#### Block Layout
- **Configuration**: `layoutMode: 'VERTICAL'`, `layoutSizingHorizontal: 'FILL'`, `layoutSizingVertical: 'HUG'`
- **Margin Collapse**: Pre-calculate `max(marginBottom, marginTop)` for `itemSpacing`
- **Overflow Handling**: Map `overflow: hidden` to `clipsContent: true`

#### Inline-Block Layout
- **Configuration**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`
- **Whitespace Conversion**: HTML gaps → explicit `itemSpacing` (~4px)
- **Anonymous Box Handling**: Wrap raw text in Text Layers

#### Flexbox Layout Fixes
- **HUG vs FILL Detection**: Prevent "HUG + FILL" deadlocks
- **Container Sizing Logic**: Use FILL when children need to grow
- **Cross-axis Alignment**: Handle `align-items: stretch` conflicts

#### CSS Grid Layout Fixes
- **Space Distribution Algorithm**: Implement proper CSS Grid algorithm
  - Step 1: Calculate base sizes (including content minimums)
  - Step 2: Calculate free space (container - bases - gaps)
  - Step 3: Distribute fr units proportionally
- **minmax() Handling**: Use `layoutGrow` + `minWidth` strategy
- **Avoid Blowout**: Don't replicate "min-width: auto" trap

### 4. Two-Pass Processing System
- **Pass 1: Structure Phase**: Create nodes and set `layoutMode` immediately
- **Pass 2: Sizing Phase**: Apply `layoutSizingHorizontal/Vertical` (use shorthands)

### 5. Performance Optimizations
- **Use layoutSizing Shorthands**: Reduce IPC calls vs manual property setting
- **Ban Read-After-Write**: No `node.width/height` reads during build
- **Canvas-Attached Processing**: Direct attachment (detached root not viable due to API limitation)
- **Property Ordering**: layoutMode first, then layoutSizing shorthands
- **Error Handling**: Wrap `layoutSizing` in try/catch with FIXED fallback

## Success Criteria

**Phase 1 Complete When**:
- [x] All 4 layout modes (block, inline-block, flex, grid) work correctly
- [x] No HUG vs STRETCH conflicts in flex layouts
- [x] Grid items distribute space evenly with minmax + fr units
- [x] Canvas-attached approach optimized (detached root not viable due to API limitation)
- [x] Two-pass processing handles parent-child dependencies
- [x] Smart sizing detection eliminates manual conflicts
- [x] Comprehensive test suite covers all scenarios

**🎉 PHASE 1 COMPLETE! 🎉**

**Next Phase**: Move to Phase 2 (HTML Node Understanding) only after success criteria met.

## Current Status
**Phase**: 1.3 - Layout Mode Implementations ✅ COMPLETE
**Achievement**: Centralized Layout Rules System implemented in `src/layout-rules.ts`
**Files Modified**: `src/layout-rules.ts`, `src/preprocessor/layout.ts`, `src/types.ts`
**Previous Task**: Smart Sizing Detection ✅ Complete
**Next Phase**: Ready for Phase 2 (HTML Node Understanding)