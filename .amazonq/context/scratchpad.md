# Scratchpad - Current Work Session
<!-- We use this file to align on the current work before implementing. -->
<!-- Only edit below this comment. -->

## Problem: Double Wrapper Creation for Margin Collapse

### Current Behavior
```
- section wrapper (margin-bottom: 48px)
  - section child 1 wrapper
    - section child 1
  - section child 2 wrapper (margin-bottom: 16px)
    - section child 2 (P tag)
```

### Expected Behavior (CSS Margin Collapse)
```
- section wrapper (margin-bottom: 48px) ← winner, keeps wrapper
  - section child 1 wrapper
    - section child 1
  - section child 2 (P tag) ← loser, no wrapper needed
```

### Root Cause
- `collapseMargins()` only handles sibling-to-sibling collapse
- Missing parent-child margin collapse logic
- `normalizeNode()` creates wrappers for ALL nodes with margins

### Solution
1. **Enhance `collapseMargins()`** to handle parent-child collapse
2. **Add logic** for last child's bottom margin vs parent's bottom margin
3. **Winner keeps margin, loser gets margin = 0**
4. **Only nodes with non-zero margins get wrappers**

### Implementation Plan
- Modify `collapseMargins()` in `src/preprocessor/optimization.ts`
- Add parent-child collapse after sibling collapse
- Test with the preprocessed JSON data

### Files to Change
- `src/preprocessor/optimization.ts` - enhance `collapseMargins()`

### Test Cases Needed

#### 1. Sibling Margin Collapse (Already Working)
```
Input:
- child1: margin-bottom: 20px
- child2: margin-top: 15px

Expected:
- child1: margin-bottom: 20px (winner)
- child2: margin-top: 0px (collapsed)
```

#### 2. Parent-Child Bottom Margin Collapse (Main Issue)
```
Input:
- parent: margin-bottom: 48px
- lastChild: margin-bottom: 16px

Expected:
- parent: margin-bottom: 48px (winner)
- lastChild: margin-bottom: 0px (collapsed)
```

#### 3. Parent-Child Top Margin Collapse
```
Input:
- parent: margin-top: 24px
- firstChild: margin-top: 32px

Expected:
- parent: margin-top: 0px (collapsed)
- firstChild: margin-top: 32px (winner)
```

#### 4. Complex Multi-Level Collapse
```
Input:
- grandparent: margin-bottom: 64px
- parent: margin-bottom: 48px
- lastChild: margin-bottom: 16px

Expected:
- grandparent: margin-bottom: 64px (winner)
- parent: margin-bottom: 0px (collapsed)
- lastChild: margin-bottom: 0px (collapsed)
```

#### 5. No Collapse Cases (Preserve Current Behavior)
```
- Parent has padding/border (blocks collapse)
- Flex/Grid containers (different layout rules)
- Positioned elements (absolute/relative)
- Different margin directions (left/right)
```

### Current Test Coverage
- ✅ Basic sibling collapse (line 108-125)
- ❌ Parent-child collapse
- ❌ Multi-level collapse
- ❌ Edge cases (padding/border blocking)

### Files to Change
- `src/preprocessor/optimization.ts` - enhance `collapseMargins()`
- `test/preprocessor.test.ts` - add parent-child collapse tests

## ✅ IMPLEMENTATION COMPLETE

### What Was Fixed
- Enhanced `collapseMargins()` function to handle parent-child margin collapse
- Added `canCollapseMargins()` helper to check blocking conditions
- Parent's bottom margin vs last child's bottom margin competition
- Parent's top margin vs first child's top margin competition
- Proper blocking when parent has padding, borders, or is flex/grid container

### Test Results
✅ Parent-child bottom margin collapse (48px parent wins, 16px child collapsed)
✅ Parent-child top margin collapse (32px child wins, 24px parent collapsed)  
✅ Prevents collapse when parent has padding (both keep margins)
✅ Prevents collapse in flex containers (both keep margins)

### Key Changes Made
1. **Enhanced `collapseMargins()` in `src/preprocessor/optimization.ts`**:
   - Added parent-child top margin collapse logic
   - Added parent-child bottom margin collapse logic
   - Maintained existing sibling margin collapse

2. **Added `canCollapseMargins()` helper function**:
   - Blocks collapse when parent has padding > 0
   - Blocks collapse when parent has borders
   - Blocks collapse for flex/grid containers
   - Blocks collapse for positioned elements

3. **Added comprehensive tests in `test/preprocessor.test.ts`**:
   - Parent-child bottom margin collapse test
   - Parent-child top margin collapse test
   - Padding blocking test
   - Flex container blocking test

### Result
The original issue is now fixed:
- Section with 48px bottom margin gets wrapper
- P tag with 16px bottom margin has margin collapsed to 0, no wrapper needed
- Only the larger margin creates a wrapper, preventing double wrappers

This correctly implements CSS margin collapse behavior in the Figma plugin.