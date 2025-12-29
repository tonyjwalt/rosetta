<!--
SCRATCHPAD - Phase 1: Robust Layout System Implementation
-->

# PHASE 1: ROBUST LAYOUT SYSTEM 🎯

## **CURRENT FOCUS: Layout Mode Mastery**

### **1. Block Layout** - NEEDS IMPLEMENTATION
**Status**: Research complete - ready for implementation
- [x] **Block-level sizing**: width: auto = FILL, height: auto = HUG
- [x] **Block stacking**: Vertical flow with margin collapse (max of adjacent margins)
- [x] **Block containers**: layoutMode: 'VERTICAL' for block context
- [x] **Margin collapse handling**: Pre-calculate resolved spacing, use itemSpacing
- [ ] **Implementation**: Create block layout configuration in preprocessor

### **2. Inline-Block Layout** - NEEDS IMPLEMENTATION  
**Status**: Research complete - ready for implementation
- [x] **Inline flow**: Horizontal arrangement with layoutMode: 'HORIZONTAL' + layoutWrap: 'WRAP'
- [x] **Block properties**: Width/height respected, no margin collapse (unlike block elements)
- [x] **Baseline alignment**: Use counterAxisAlignItems: 'BASELINE' (Figma shortcut: B)
- [x] **Wrapping behavior**: Elements wrap to new line when container width exceeded
- [x] **Whitespace handling**: Convert implicit HTML gaps to explicit itemSpacing (~4px)
- [ ] **Implementation**: Create inline-block layout configuration in preprocessor

### **3. Flexbox Layout** - CRITICAL FIXES NEEDED
**Status**: Research complete - root cause identified
- [x] **"HUG + FILL" Deadlock**: Container HUG + Child FILL = child fails to grow (zero free space)
- [x] **Container Sizing Logic**: HUG only when adapting to children, FILL when defining layout structure
- [x] **Child Sizing Strategy**: STRETCH only if parent has defined size (FIXED/FILL)
- [x] **Conflict Detection**: Flag HUG parent + FILL child combinations
- [ ] **Implementation**: Create smart sizing detection function

### **4. CSS Grid Layout** - CRITICAL FIXES NEEDED
**Status**: Research complete - root cause identified
- [x] **"min-width: auto" Trap**: Grid items default to content size, not 0 (causes blowout)
- [x] **Space Distribution Algorithm**: Base sizes calculated first, then fr units get leftover space
- [x] **Grid Item Sizing**: Effective minimum = max(defined_min, content_min_size)
- [x] **Figma Mapping**: Use Fill + Min Width, avoid CSS "blowout" behavior
- [ ] **Implementation**: Fix grid space calculation to use proper algorithm

---

## **LAYOUT CONFLICT RESOLUTION** 🔧

### **Smart Sizing Detection Strategy**
**Goal**: Eliminate HUG vs STRETCH conflicts through intelligent mode selection

**Decision Matrix**:
- **FIXED**: When explicit width/height provided in CSS
- **FILL**: When flex child with flex-grow > 0 OR grid item with fr units
- **HUG**: When content-based sizing (no explicit dimensions, no growth)

**Implementation Plan**:
- [ ] **Sizing Mode Detector**: Function to analyze CSS properties and determine optimal Figma sizing
- [ ] **Container-Child Coordination**: Ensure container and children have compatible sizing modes
- [ ] **Fallback Strategy**: When conflicts detected, prefer content preservation over exact CSS match

### **Cross-Layout Nesting Support**
**Status**: Grid inside flex, flex inside grid scenarios untested
- [ ] **Nested Layout Detection**: Identify when layout modes are nested
- [ ] **Context Propagation**: Pass parent layout context to children
- [ ] **Conflict Resolution**: Handle incompatible layout combinations gracefully

---

## **IMMEDIATE ACTION PLAN** 📋

### **Phase 1A: Diagnostic & Analysis** (COMPLETE)
1. **Examine Current Layout Logic**: ✅
   - [x] Analyze `calculateFlexConfig()` in `src/preprocessor/layout.ts`
   - [x] Analyze `calculateGridConfig()` in `src/preprocessor/layout.ts`
   - [x] Review post-processor layout application logic
   - [x] Document current sizing mode decision logic

2. **Architecture Analysis**: ✅
   - [x] Current node creation flow documented
   - [x] Layout logic issues identified
   - [x] Implementation priority order established

### **Phase 1B: Core Implementation** (CURRENT SPRINT)
1. **Implement Detached Root Pattern**: 🔄 IN PROGRESS
   - [ ] Modify `core-processor.ts` main container creation
   - [ ] Update `drawNode()` to build in memory
   - [ ] Single canvas attachment at end

2. **Implement Smart Sizing Detection**:
   - [ ] Create `determineSizingMode()` function
   - [ ] Add conflict resolver utility
   - [ ] Update flex configuration to use smart sizing
   - [ ] Update grid configuration to use smart sizing

3. **Fix Critical Layout Issues**:
   - [ ] Implement block layout configuration
   - [ ] Implement inline-block layout configuration
   - [ ] Fix grid space distribution algorithm
   - [ ] Add two-pass processing system

### **Phase 1C: Validation & Testing** (Final Sprint)
1. **Layout Testing Suite**:
   - [ ] Comprehensive test coverage for all layout modes
   - [ ] Cross-layout nesting test scenarios
   - [ ] Regression tests for fixed issues

2. **Real-world Validation**:
   - [ ] Test with complex layout combinations
   - [ ] Validate against CSS specification behavior
   - [ ] Performance testing with nested layouts

---

## **SUCCESS CRITERIA** ✅

**Phase 1 Complete When**:
- [ ] All 4 layout modes (block, inline-block, flex, grid) work correctly
- [ ] No HUG vs STRETCH conflicts in flex layouts
- [ ] Grid items distribute space evenly with minmax + fr units
- [ ] Nested layout combinations work without conflicts
- [ ] Comprehensive test suite covers all layout scenarios
- [ ] Smart sizing detection eliminates manual sizing mode conflicts

**Next Phase**: Move to Phase 2 (HTML Node Understanding) only after Phase 1 success criteria met.

---

**CURRENT STATUS**: Phase 1A complete - Ready for Phase 1B with optimal workflow
**NEXT ACTION**: Implement "Detached Root" strategy and two-pass layout processing

---

## **PHASE 1A COMPLETE** ✅

**Research Summary**:
- [x] **Block Layout**: Width auto = FILL, height auto = HUG, margin collapse = max(adjacent)
- [x] **Flexbox Layout**: "HUG + FILL" deadlock identified, container must be FIXED/FILL for children to grow
- [x] **CSS Grid Layout**: "min-width: auto" trap causes blowout, use Fill + Min Width strategy
- [x] **Figma API**: Property order critical (layoutMode first, layoutSizing shorthands, avoid vertical wrap)
- [x] **Recursive Workflow**: "Detached Root" strategy + two-pass processing for optimal performance

**Key Implementation Strategy**:
1. **"Detached Root" Pattern**: Create root, detach immediately, build tree in memory, attach once
2. **Two-Pass Processing**: 
   - Pass 1: Structure + layoutMode (top-down)
   - Pass 2: Sizing resolution (parent-first)
3. **Conflict Resolution**: Auto-detect HUG parent + FILL child, force parent to FIXED
4. **Performance**: Use layoutSizing shorthands, ban read-after-write operations

**Critical Architecture Changes Needed**:
- **Node-factory**: Implement detached root pattern
- **Post-processor**: Split into structure + sizing phases
- **Conflict resolver**: Add HUG/FILL detection utility
- **Error handling**: Wrap layoutSizing in try/catch with FIXED fallback

**Ready for Phase 1B**: Implementation with optimal workflow and performance patterns

---

## **CURRENT ARCHITECTURE ANALYSIS** 🔍

**Status**: Phase 1A diagnostic complete - Current code examined

### **Current Node Creation Flow**:
1. **`core-processor.ts`**: Main entry point
   - Creates main container frame **directly on canvas** (`figma.currentPage.appendChild(frame)`)
   - Calls `drawNode()` recursively for each child
   - **ISSUE**: Live building - each node added to canvas as created (performance problem)

2. **`drawNode()` Pattern**: 
   - Creates node via `node-factory.ts`
   - Immediately appends to parent (`parentNode.appendChild(node)`)
   - **ISSUE**: No detached root pattern

3. **Layout Application**:
   - `applyLayout()` sets layout properties during creation
   - `applyExternalLayout()` sets parent-child relationships
   - `postProcessLayout()` fixes issues after tree is complete
   - **ISSUE**: Mixed old/new API usage, no two-pass system

### **Current Layout Logic Status**:

#### **In `preprocessor/layout.ts`:**
- ✅ **Smart flex sizing** partially implemented (lines 158-169)
- ❌ **Missing block/inline-block** layout configurations
- ❌ **Grid space distribution** uses simple approach, not CSS algorithm
- ❌ **No conflict resolution** utility

#### **In `node-factory.ts`:**
- ❌ **Live building** - nodes added to canvas immediately
- ❌ **Mixed property setting** - some use old API (`layoutAlign`), some new (`layoutSizingHorizontal`)
- ❌ **No two-pass system** - layout properties set during creation

### **Implementation Priority Order**:
1. **Detached Root Pattern** (highest performance impact)
2. **Smart Sizing Detection** (fixes critical HUG/FILL conflicts)
3. **Missing Layout Modes** (block, inline-block)
4. **Grid Algorithm Fix** (proper space distribution)
5. **Two-Pass System** (optimal property ordering)

---

## **PHASE 1B: IMPLEMENTATION TRACKING** 📋

### **Current Implementation Status**:
- [x] **Architecture Analysis**: Complete
- [ ] **Detached Root Pattern**: Ready to implement
- [ ] **Smart Sizing Detection**: Ready to implement  
- [ ] **Layout Mode Fixes**: Ready to implement
- [ ] **Two-Pass System**: Ready to implement

### **Next Action**: 
**Implement Detached Root Pattern** in `core-processor.ts`
- Modify main container creation to use detached root
- Update `drawNode()` to build in memory
- Single canvas attachment at end

---

## **PHASE 1B: IMPLEMENTATION PLAN** 🚀

**Status**: Ready to implement - All research complete
**Goal**: Implement robust layout system with smart sizing detection

### **Architecture Changes Required**

#### **1. Node Factory Restructure**
- [ ] **Implement Detached Root Pattern**:
  ```typescript
  const rootNode = figma.createFrame();
  rootNode.remove(); // Detach for off-screen building
  // Build tree in memory...
  figma.currentPage.appendChild(rootNode); // Single attachment
  ```
- [ ] **Initialize with layoutMode: 'NONE'** to prevent premature layout calculations
- [ ] **Return detached nodes** to main processing context

#### **2. Post-Processor Split (Two-Pass System)**
- [ ] **Pass 1: Structure Phase**
  - Create nodes and set `layoutMode` immediately
  - Process top-down (parent before children)
  - No sizing properties yet
- [ ] **Pass 2: Sizing Phase**
  - Apply `layoutSizingHorizontal/Vertical` (use shorthands)
  - Process parent-first (parent FIXED before child FILL)
  - Apply spacing, padding, alignment

#### **3. Smart Sizing Detection System**
- [ ] **Create `determineSizingMode()` function**:
  - Block: Always FILL horizontal, HUG vertical
  - Flex: HUG when adapting to children, FILL when defining structure
  - Grid: Use FILL + minWidth, avoid CSS blowout
  - Inline-block: HUG for auto width, FIXED for explicit width
- [ ] **Conflict Resolver Utility**:
  ```typescript
  if (parent.sizing === 'HUG' && child.sizing === 'FILL') {
    parent.sizing = 'FIXED'; // Auto-resolve conflict
  }
  ```

### **Layout Mode Implementations**

#### **Block Layout**
- [ ] **Configuration**: `layoutMode: 'VERTICAL'`, `layoutSizingHorizontal: 'FILL'`, `layoutSizingVertical: 'HUG'`
- [ ] **Margin Collapse**: Pre-calculate `max(marginBottom, marginTop)` for `itemSpacing`
- [ ] **Overflow Handling**: Map `overflow: hidden` to `clipsContent: true`

#### **Inline-Block Layout**
- [ ] **Configuration**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`
- [ ] **Whitespace Conversion**: HTML gaps → explicit `itemSpacing` (~4px)
- [ ] **Anonymous Box Handling**: Wrap raw text in Text Layers

#### **Flexbox Layout Fixes**
- [ ] **HUG vs FILL Detection**: Prevent "HUG + FILL" deadlocks
- [ ] **Container Sizing Logic**: Use FILL when children need to grow
- [ ] **Cross-axis Alignment**: Handle `align-items: stretch` conflicts

#### **CSS Grid Layout Fixes**
- [ ] **Space Distribution Algorithm**: Implement proper CSS Grid algorithm
  - Step 1: Calculate base sizes (including content minimums)
  - Step 2: Calculate free space (container - bases - gaps)
  - Step 3: Distribute fr units proportionally
- [ ] **minmax() Handling**: Use `layoutGrow` + `minWidth` strategy
- [ ] **Avoid Blowout**: Don't replicate "min-width: auto" trap

### **Performance Optimizations**
- [ ] **Use layoutSizing Shorthands**: Reduce IPC calls vs manual property setting
- [ ] **Ban Read-After-Write**: No `node.width/height` reads during build
- [ ] **Batch Operations**: Single canvas attachment at end
- [ ] **Error Handling**: Wrap `layoutSizing` in try/catch with FIXED fallback

### **Testing Strategy**
- [ ] **Unit Tests**: Each layout mode configuration function
- [ ] **Integration Tests**: HUG/FILL conflict resolution
- [ ] **Performance Tests**: Detached root vs live building
- [ ] **Edge Case Tests**: Margin collapse, baseline alignment, grid distribution

---

## **SUCCESS CRITERIA** ✅

**Phase 1 Complete When**:
- [ ] All 4 layout modes (block, inline-block, flex, grid) work correctly
- [ ] No HUG vs STRETCH conflicts in flex layouts
- [ ] Grid items distribute space evenly with minmax + fr units
- [ ] Detached root pattern implemented for performance
- [ ] Two-pass processing handles parent-child dependencies
- [ ] Smart sizing detection eliminates manual conflicts
- [ ] Comprehensive test suite covers all scenarios

**Next Phase**: Move to Phase 2 (HTML Node Understanding) only after success criteria met.