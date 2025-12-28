<!--
SCRATCHPAD - Working Space for Plan Alignment
-->

# JSON to Layers Plugin - CORRECTED Roadmap & Priorities

## Current State Analysis ✅

**You're absolutely right!** After reviewing the codebase, I found significant features already implemented:

### ✅ **ALREADY IMPLEMENTED** (Missed in original roadmap):
- **CSS Grid Support**: Full grid layout with `figmaLayoutMode: 'GRID'`, minmax parsing, gap handling
- **Background Gradients**: Complete linear & radial gradient parsing with Figma transforms
- **Pseudo-elements**: ::before/::after conversion to child nodes with proper ordering
- **Type Safety**: Comprehensive TypeScript interfaces, validation helpers, bounds checking
- **Performance Monitoring**: `PerformanceLogger` class, font cache stats, automatic warnings
- **Enhanced Error Handling**: Centralized `ErrorReporter` with fallback tracking, debug/production modes

### ✅ **ROBUST FOUNDATION**:
- **88% Test Coverage**: Comprehensive unit tests including grid, gradients, pseudo-elements
- **Modular Architecture**: 6-module preprocessor pipeline with clear separation of concerns
- **Font System**: LRU cache, fallback chains, CSS-compliant weight mapping
- **Layout System**: Flexbox, CSS Grid, absolute positioning with Figma constraints

---

## **ACTUAL GAPS & PRIORITIES**

### 1. **Z-Index Layer Ordering** 🎯 **HIGH PRIORITY**
**Status**: Missing from codebase
- [ ] **Layer reordering** - Sort nodes by z-index after creation
- [ ] **Stacking context** - Handle nested z-index contexts
- [ ] **Default ordering** - Maintain DOM order when z-index equal

### 2. **Visual Regression Testing** 🎯 **HIGH PRIORITY** 
**Status**: Infrastructure missing
- [ ] **MCP-based screenshot workflow** - Capture Figma output programmatically
- [ ] **Golden reference system** - Store approved visual baselines
- [ ] **Automated comparison** - Detect pixel-level differences

### 3. **Flex/Grid Layout Issues** 🎯 **MEDIUM PRIORITY**
**Status**: You mentioned some issues - need investigation
- [ ] **Flex container sizing** - Debug auto-width behavior
- [ ] **Grid item positioning** - Verify grid-area, grid-column support
- [ ] **Nested layout conflicts** - Grid inside flex, flex inside grid

### 4. **Positioning Improvements** 🎯 **MEDIUM PRIORITY**
**Status**: Basic support exists, needs enhancement
- [ ] **Complex absolute positioning** - Multiple positioned ancestors
- [ ] **Sticky positioning** - CSS sticky support
- [ ] **Transform-based positioning** - CSS transform integration

### 5. **Enhanced Pseudo-element Support** 🎯 **LOW PRIORITY**
**Status**: Basic support exists, could be enhanced
- [ ] **Pseudo-element positioning** - Absolute positioned ::before/::after
- [ ] **Complex pseudo content** - Images, gradients in pseudo-elements
- [ ] **Multiple pseudo-elements** - Multiple ::before or ::after per element

---

## **IDENTIFIED LAYOUT ISSUES** 🚨

### **Issue 1: Flex Container Sizing Conflict**
**Problem**: 
- Flex children set to STRETCH vertically
- Flex container set to HUG children
- Result: Children become smaller than their content

**Root Cause**: Figma's HUG vs STRETCH conflict
- If container HUGS → children can't grow beyond content
- If children HUG → they won't stretch when container grows

**Potential Solutions**:
- [ ] Smart sizing mode detection based on content
- [ ] Prefer FILL for flex children when container has explicit size
- [ ] Use FIXED sizing for containers with known dimensions

### **Issue 2: CSS Grid Uneven Distribution**
**Problem**:
- Grid with `minmax(300px, 1fr)` and 2 cards
- Both cards should divide space evenly
- Actual: Card 1 = 300px, Card 2 = 500px
- Expected: Both cards = 400px (800px ÷ 2)

**Root Cause**: Grid item sizing logic incorrect
- minWidth being applied but not 1fr growth
- Space distribution not working properly

**Potential Solutions**:
- [ ] Fix grid space calculation algorithm
- [ ] Ensure both minWidth AND layoutGrow are applied
- [ ] Debug grid item sizing in post-processor

---

## **IMMEDIATE PRIORITIES** 🎯

### 1. **Fix Flex Container Sizing** - HIGH PRIORITY
**Status**: Critical layout issue affecting usability
- [ ] Analyze current flex sizing logic in `layout.ts`
- [ ] Implement smart HUG vs FILL detection
- [ ] Add tests for flex sizing scenarios

### 2. **Fix CSS Grid Distribution** - HIGH PRIORITY  
**Status**: Grid items not sizing correctly
- [ ] Debug grid space calculation in `calculateGridConfig()`
- [ ] Fix minmax + 1fr distribution logic
- [ ] Verify grid item properties in post-processor

### 3. **Z-Index Layer Ordering** - MEDIUM PRIORITY
**Status**: Missing from codebase
- [ ] Implement layer reordering by z-index

### 4. **Visual Regression Testing** - MEDIUM PRIORITY
**Status**: Infrastructure missing for preventing regressions
- [ ] Set up MCP-based screenshot workflow

---

## **DEBUG PLAN**

### **Step 1: Examine Current Layout Logic**
1. Check `calculateFlexConfig()` in `layout.ts`
2. Check `calculateGridConfig()` in `layout.ts` 
3. Check post-processor grid item handling

### **Step 2: Create Test Cases**
1. Flex container with content-based children
2. CSS Grid with minmax(300px, 1fr) and 2 items

### **Step 3: Fix & Validate**
1. Implement fixes for sizing conflicts
2. Test with MCP server + Figma output
3. Add regression tests

**Next Action**: Examine the layout configuration code to understand the current sizing logic.