# Center Alignment Issue - node-88

## Problem Statement
node-88 (SVG element) is not center-aligned within its parent container despite having `textAlign: "center"` in the original data.

## Current State Analysis
From `debug/current-sample-processed.json`:

**node-88 (SVG Element)**:
- `textAlignFigma: "CENTER"` ✅ 
- `figmaLayoutMode: "HORIZONTAL"`
- `figmaLayoutSizingHorizontal: "HUG"`
- `figmaLayoutSizingVertical: "HUG"`

**Parent Container (DIV_WRAPPER)**:
- `figmaLayoutMode: "VERTICAL"`
- `figmaLayoutSizingHorizontal: "FILL"`
- Missing alignment properties for centering child

## Root Cause Identified

**The Issue**: Node-87 gets wrapped by a margin wrapper during preprocessing, but the wrapper doesn't inherit the `textAlign: "center"` property. Then node-87 gets pruned as "invisible," leaving node-88 (SVG) without its centering parent.

**Original Data**:
- node-87 (DIV): `textAlign: "center"`, contains node-88 (SVG)
- node-88 (SVG): `display: "inline-block"` (should be centered by parent)

**After Processing**:
- node-87: Wrapped by DIV_WRAPPER, then pruned as invisible
- DIV_WRAPPER: Missing `textAlign: "center"` (not inherited)
- node-88: Now direct child of wrapper, no centering applied

## Complete Investigation Results

### Wrapper Creation Logic Found
**Location**: `src/preprocessor/optimization.ts` - `normalizeNode()` function (lines 225-270)

**Current Wrapper Creation**:
```typescript
const wrapper: NodeData = {
  type: `${node.type || 'DIV'}_WRAPPER`,
  // ... other properties
  display: 'block',  // ← Always block, should inherit from wrapped element
  // ... missing textAlign inheritance
};
```

**Problems Identified**:
1. **Always Block Display**: Wrapper always gets `display: 'block'` regardless of wrapped element's display type
2. **Missing textAlign Inheritance**: Wrapper doesn't inherit `textAlign` from wrapped element
3. **CSS Compliance Issue**: `text-align` works on both `block` and `inline-block` elements (any block container box)

### Text-Align Processing Logic Found
**Location**: `src/preprocessor/layout.ts` - `applyLayoutDefaults()` function (lines 218-220)

**Current Logic**:
```typescript
if (node.display === 'block' && node.textAlign === 'center') {
  node.counterAxisAlignItems = "CENTER";
}
```

**Problems Identified**:
1. **Missing inline-block Support**: Should include `inline-block` elements since they also generate block container boxes
2. **Correct CSS Behavior**: Both `block` and `inline-block` elements can center their children with `text-align: center`

## Required Fixes

### Fix 1: Update Text-Align Logic (src/preprocessor/layout.ts)
**Location**: Line 218-220 in `applyLayoutDefaults()` function

**Current**:
```typescript
if (node.display === 'block' && node.textAlign === 'center') {
  node.counterAxisAlignItems = "CENTER";
}
```

**Should Be**:
```typescript
if ((node.display === 'block' || node.display === 'inline-block') && node.textAlign === 'center') {
  node.counterAxisAlignItems = "CENTER";
}
```

### Fix 2: Inherit Properties in Wrapper Creation (src/preprocessor/optimization.ts)
**Location**: Lines 225-270 in `normalizeNode()` function

**Add After Line 240** (after `display: 'block',`):
```typescript
// Inherit appropriate display type and text alignment from wrapped element
// Only inherit simple display types that make sense for margin wrappers
if (node.display === 'inline-block') {
  wrapper.display = 'inline-block';
} else if (node.display === 'flex' || node.display === 'grid' || node.display === 'table' || node.display === 'list-item') {
  // Complex display types should be simplified for margin wrappers
  // These elements typically behave like block-level elements in document flow
  wrapper.display = 'block';
} // else: keep default 'block' for other cases

if (node.textAlign) {
  wrapper.textAlign = node.textAlign;
}
```

## Expected Result Chain
1. **Wrapper Creation**: DIV_WRAPPER inherits `display: "block"` and `textAlign: "center"` from node-87
2. **Layout Processing**: Updated logic applies `counterAxisAlignItems: "CENTER"` to wrapper
3. **Final Result**: node-88 gets horizontally centered within its parent container

## Success Criteria
- DIV_WRAPPER inherits `textAlign: "center"` from wrapped node-87
- DIV_WRAPPER gets `figmaCounterAxisAlignItems: "CENTER"` via existing logic
- node-88 appears horizontally centered in its container
- Inline-block elements with text-align center also work correctly
- No regression in margin wrapper functionality

## CSS Compliance Notes
- `text-align` works on any element that generates a block container box
- Both `block` and `inline-block` elements generate block container boxes
- Margin wrappers for `inline-block` elements should inherit the `inline-block` display type
- This ensures proper HUG sizing behavior (inline-block elements size to their content)

## Testing Strategy & Context

### Existing Test Infrastructure
- **Test Directory**: `/test/` with comprehensive test coverage (88%)
- **Existing Text Alignment Tests**: `test/text-alignment-mapping.test.ts` covers CSS-to-Figma text alignment conversion
- **Existing Preprocessor Tests**: `test/preprocessor.test.ts` includes wrapper creation test (`wraps nodes with margins in wrapper`)
- **Testing Patterns**: Uses `preprocessData()` function with NodeData input/output validation
- **Snapshot Testing**: Granular snapshots for layout, visual, and structure changes

### Current Test Gap
Existing tests don't cover the specific bug scenario:
- **Missing**: Wrapper `textAlign` inheritance testing
- **Missing**: `inline-block` + `textAlign: "center"` → `counterAxisAlignItems: "CENTER"` conversion
- **Missing**: End-to-end scenario matching node-87/node-88 case

### TDD Implementation Plan

#### Phase 1: Write Failing Tests (Red)
Create `test/text-align-wrapper-inheritance.test.ts` with these test cases:

1. **Wrapper textAlign Inheritance Test**:
   ```typescript
   test('wrapper should inherit textAlign from wrapped element', () => {
     const input: NodeData = {
       type: 'DIV',
       textAlign: 'center',
       margin: { top: 10, right: 0, bottom: 0, left: 0 },
       width: 100,
       height: 50
     };
     
     const result = preprocessData(input);
     expect(result.type).toBe('DIV_WRAPPER');
     expect(result.textAlign).toBe('center'); // ← Currently fails
   });
   ```

2. **Inline-block Text-Align Support Test**:
   ```typescript
   test('inline-block elements with textAlign center should get counterAxisAlignItems CENTER', () => {
     const input: NodeData = {
       type: 'DIV',
       display: 'inline-block',
       textAlign: 'center',
       width: 100,
       height: 50
     };
     
     const result = preprocessData(input);
     expect(result.counterAxisAlignItems).toBe('CENTER'); // ← Currently fails
   });
   ```

3. **End-to-End Scenario Test** (node-87/node-88 case):
   ```typescript
   test('SVG child should be centered when parent DIV has textAlign center', () => {
     const input: NodeData = {
       type: 'DIV', // node-87
       textAlign: 'center',
       margin: { top: 10, right: 0, bottom: 0, left: 0 },
       width: 200,
       height: 100,
       children: [
         {
           type: 'SVG', // node-88
           display: 'inline-block',
           width: 50,
           height: 50
         }
       ]
     };
     
     const result = preprocessData(input);
     expect(result.type).toBe('DIV_WRAPPER');
     expect(result.counterAxisAlignItems).toBe('CENTER'); // ← Currently fails
   });
   ```

4. **No Regression Tests**:
   - Existing wrapper functionality still works
   - Block elements with textAlign still work
   - Complex display types get simplified correctly

#### Phase 2: Implement Fixes (Green)

**Fix 1**: Update `src/preprocessor/layout.ts` line 218-220:
```typescript
// Current (line 218-220)
if (node.display === 'block' && node.textAlign === 'center') {
  node.counterAxisAlignItems = "CENTER";
}

// Fixed
if ((node.display === 'block' || node.display === 'inline-block') && node.textAlign === 'center') {
  node.counterAxisAlignItems = "CENTER";
}
```

**Fix 2**: Update `src/preprocessor/optimization.ts` in `normalizeNode()` function around line 240:
```typescript
// Add after `display: 'block',` line
if (node.display === 'inline-block') {
  wrapper.display = 'inline-block';
} else if (node.display === 'flex' || node.display === 'grid' || node.display === 'table' || node.display === 'list-item') {
  wrapper.display = 'block';
}

if (node.textAlign) {
  wrapper.textAlign = node.textAlign;
}
```

#### Phase 3: Verify & Refactor
- Run `npm run test` to ensure all tests pass
- Run `npm run build` to verify no TypeScript errors
- Run snapshot tests to check for regressions
- Update snapshots if visual/layout changes are expected

## Execution Plan

### Step 1: Create Test File
```bash
# Create new test file
touch test/text-align-wrapper-inheritance.test.ts
```

### Step 2: Write Failing Tests
- Import `preprocessData` and `NodeData`
- Write 4 test cases above
- Run `npm run test text-align-wrapper-inheritance.test.ts` to confirm failures

### Step 3: Implement Fixes
- **File 1**: `src/preprocessor/layout.ts` - Update text-align logic (1 line change)
- **File 2**: `src/preprocessor/optimization.ts` - Add property inheritance (5-8 lines)

### Step 4: Validation
```bash
npm run test                    # All tests should pass
npm run build                   # No TypeScript errors
npm run test:layout            # Check layout snapshots
npm run test:visual            # Check visual snapshots
```

### Step 5: Integration Testing
- Test with actual debug sample data
- Verify node-88 appears centered in Figma
- Check no regressions in existing wrapper functionality

## File Locations Summary
- **Test File**: `test/text-align-wrapper-inheritance.test.ts` (new)
- **Fix 1**: `src/preprocessor/layout.ts` line 218-220 (1 line change)
- **Fix 2**: `src/preprocessor/optimization.ts` around line 240 (5-8 lines added)
- **Validation**: Existing test suite + build verification

## Success Metrics
- All new tests pass
- No existing test regressions
- TypeScript build succeeds
- node-88 appears centered in Figma UI
- Wrapper functionality preserved for all display types