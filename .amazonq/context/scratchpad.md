# Type to Tag Migration - Scratchpad

## 🎯 Project Overview
**Goal**: Migrate "type" property to "tag" throughout the application, then reintroduce "type" for input element types

### Phase 1: Migrate "type" → "tag"
- Replace all references to "type" property with "tag"
- Update extractor to capture "tag" instead of "type"
- Update all processing logic to use "tag"
- Maintain backward compatibility during transition

### Phase 2: Reintroduce "type" for Input Elements
- Add new "type" property specifically for input element types (text, checkbox, radio, etc.)
- Update extractor to capture input type attribute
- Update processing logic to handle input-specific behavior based on type

## 📋 Phase 1 Plan: Type → Tag Migration

### 1. Investigation Phase
- [ ] Audit all "type" usage in codebase
- [ ] Identify extractor capture logic
- [ ] Map all processing dependencies
- [ ] Document test impact

## 📋 Phase 1 Implementation Steps

### Step 1: Update TypeScript Interfaces
- [ ] **File**: `src/types.ts`
  - [ ] Change `type?: string;` to `tag?: string;` in NodeData interface (line 12)
  - [ ] Change `type: 'PSEUDO_BEFORE' | 'PSEUDO_AFTER';` to `tag: 'PSEUDO_BEFORE' | 'PSEUDO_AFTER';` in PseudoElement interface (line 175)

### Step 2: Update Extractor Script
- [ ] **File**: `extractor/extractor.js`
  - [ ] Change `type: element.tagName.toUpperCase()` to `tag: element.tagName.toUpperCase()` (line 139)
  - [ ] Change `type: 'PSEUDO_BEFORE'` to `tag: 'PSEUDO_BEFORE'` (line ~320)
  - [ ] Change `type: 'PSEUDO_AFTER'` to `tag: 'PSEUDO_AFTER'` (line ~360)

### Step 3: Update Core Processing Logic
- [ ] **File**: `src/core-processor.ts`
  - [ ] Change `${data.type || 'Unknown'}` to `${data.tag || 'Unknown'}` (line 25)
  - [ ] Change `type: data.type || 'FRAME'` to `tag: data.tag || 'FRAME'` (line 35)
  - [ ] Update all type-specific processing conditions (lines 41-47):
    - [ ] `data.type === 'IMAGE_RECTANGLE'` → `data.tag === 'IMAGE_RECTANGLE'`
    - [ ] `data.type === 'SVG_ELEMENT'` → `data.tag === 'SVG_ELEMENT'`
    - [ ] `data.type === 'BUTTON'` → `data.tag === 'BUTTON'`
    - [ ] `data.type && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].indexOf(data.type)` → `data.tag && ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].indexOf(data.tag)`
    - [ ] `data.type === 'P'` → `data.tag === 'P'`
    - [ ] `data.type === 'PSEUDO_BEFORE' || data.type === 'PSEUDO_AFTER'` → `data.tag === 'PSEUDO_BEFORE' || data.tag === 'PSEUDO_AFTER'`

### Step 4: Update Test Fixtures
- [ ] **File**: `test/post-processor.test.ts`
  - [ ] Change all `type: 'div'` to `tag: 'div'` (multiple instances)
  - [ ] Change all `type: ''` to `tag: ''`
- [ ] **File**: `test/dimension-fallbacks.test.ts`
  - [ ] Change all `type: 'DIV'` to `tag: 'DIV'` (multiple instances)
- [ ] **File**: `test/command-pattern-validation.test.ts`
  - [ ] Update type references in test fixtures
- [ ] **File**: `test/utils.test.ts`
  - [ ] Update type references in test fixtures
- [ ] **File**: `test/flex-width-debug.test.ts`
  - [ ] Update type references in test fixtures

### Step 5: Update Snapshot Files
- [ ] **File**: `test/snapshots/structure/structure-hierarchy.json`
  - [ ] Change all `"type":` to `"tag":` (100+ instances)
- [ ] **File**: `test/snapshots/layout/layout-properties.json`
  - [ ] Change all `"type":` to `"tag":` (estimated 50+ instances)
- [ ] **File**: `test/snapshots/visual/visual-properties.json`
  - [ ] Change all `"type":` to `"tag":` (estimated 50+ instances)
- [ ] **File**: `test/snapshots/preprocessed-output.json`
  - [ ] Change all `"type":` to `"tag":` (estimated 20+ instances)

### Step 6: Update Debug Sample Data
- [ ] **File**: `debug/current-sample.json`
  - [ ] Change all `"type":` to `"tag":` (visible instances in current sample)

### Step 7: Run Snapshot Updates
- [ ] **Command**: `npm run test:snapshots:update`
  - [ ] This will automatically update all snapshot files with new "tag" property
  - [ ] ⚠️ **Critical**: Review all snapshot changes carefully - should only be "type" → "tag" renames
  - [ ] Verify no other properties or structure changes occurred

### Step 8: Validation & Testing
- [ ] **Command**: `npm run build` - Verify TypeScript compilation
- [ ] **Command**: `npm run test` - Run full test suite
- [ ] **Command**: `npm run test:coverage` - Verify coverage maintained
- [ ] **Manual Test**: Load plugin in Figma and test with sample JSON
- [ ] **Regression Test**: Verify existing layouts still render correctly

---
*Status: Implementation steps defined, ready for execution*
*Next: Begin Step 1 - Update TypeScript interfaces*

## 🔍 Investigation Results

### ✅ Current "type" Usage Analysis

#### 1. Extractor (`extractor/extractor.js`)
- **Line 139**: `type: element.tagName.toUpperCase()` - Captures HTML tag name
- **Values**: DIV, INPUT, SPAN, BUTTON, IMG, SVG, H1-H6, P, etc.
- **Pseudo-elements**: Uses `type: 'PSEUDO_BEFORE'` and `type: 'PSEUDO_AFTER'`

#### 2. TypeScript Interface (`src/types.ts`)
- **Line 12**: `type?: string;` in NodeData interface
- **Line 175**: `type: 'PSEUDO_BEFORE' | 'PSEUDO_AFTER';` in PseudoElement interface

#### 3. Core Processing (`src/core-processor.ts`)
- **Line 25**: `${data.type || 'Unknown'}` - Logging context
- **Line 35**: `type: data.type || 'FRAME'` - Debug node creation
- **Lines 41-47**: Type-specific processing:
  - `IMAGE_RECTANGLE` → Rectangle node
  - `SVG_ELEMENT` → Rectangle node  
  - `BUTTON` → Frame node
  - `H1-H6` → Text node
  - `P` → Text node
  - `PSEUDO_BEFORE/AFTER` → Text node

#### 4. Test Files Impact
- **5+ test files** use `type` property in fixtures
- **Pattern**: Mix of lowercase (`'div'`) and uppercase (`'DIV'`) values
- **Scope**: ~50+ test cases need updating

### 📋 Migration Scope

#### Files Requiring Changes
1. **`extractor/extractor.js`** - Change `type:` to `tag:`
2. **`src/types.ts`** - Update NodeData and PseudoElement interfaces
3. **`src/core-processor.ts`** - Update all `data.type` references to `data.tag`
4. **`test/*.ts`** - Update all test fixtures (5+ files, ~50+ cases)
5. **`debug/current-sample.json`** - Update sample data

#### Type-Specific Processing Rules Found
- **Image handling**: `IMAGE_RECTANGLE` → Rectangle
- **SVG handling**: `SVG_ELEMENT` → Rectangle
- **Button styling**: `BUTTON` → Frame with special handling
- **Heading elements**: `H1-H6` → Text nodes
- **Paragraph elements**: `P` → Text nodes
- **Pseudo-elements**: `PSEUDO_BEFORE/AFTER` → Text nodes

---
*Status: Investigation complete, ready to implement Phase 1*
*Next: Begin systematic migration of "type" → "tag"*