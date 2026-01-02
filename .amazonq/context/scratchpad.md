# Margin Wrapper Sizing Inheritance Bug - READY FOR FIX

## 🚨 CRITICAL BUG IDENTIFIED

**Issue**: Margin wrappers use their own `display: 'block'` defaults instead of inheriting sizing behavior from the child they wrap.

**Impact**: A elements with margins appear as full-width blocks instead of hugging their text content.

## 🔍 Root Cause Analysis

### Debug Evidence
```
🔍 [WRAPPER CREATION] A_WRAPPER created: {
  childSizingH: 'HUG',     // ✅ Child correctly has HUG
  wrapperSizingH: 'FILL'   // ❌ Wrapper gets FILL instead of HUG!
}
```

### The Problem
**Location**: `src/preprocessor/optimization.ts` in `normalizeNode()` function

**Current Logic**:
1. Child element has `figmaLayoutSizingHorizontal: 'HUG'` (correct)
2. Wrapper created with `display: 'block'` (hardcoded)
3. `calculateLayoutConfig(wrapper)` gives block defaults: `figmaLayoutSizingHorizontal: 'FILL'`
4. Child's `HUG` sizing is completely ignored

**Expected Logic**:
- Wrapper should inherit child's sizing behavior
- If child HUGs → wrapper should HUG  
- If child FILLs → wrapper should FILL

## 🎯 The Fix

**File**: `src/preprocessor/optimization.ts`
**Function**: `normalizeNode()`
**Lines**: Around line 340-350 where layout config is applied to wrapper

**Current Code**:
```typescript
const layoutConfig = calculateLayoutConfig(wrapper);
wrapper.figmaLayoutMode = layoutConfig.layoutMode;
wrapper.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
wrapper.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
wrapper.figmaLayoutWrap = layoutConfig.layoutWrap;
wrapper.figmaItemSpacing = layoutConfig.itemSpacing;
wrapper.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
wrapper.figmaLayoutSizingVertical = layoutConfig.figmaLayoutSizingVertical;
wrapper.figmaLayoutSizingHorizontal = layoutConfig.figmaLayoutSizingHorizontal;
wrapper.figmaLayoutAlign = layoutConfig.figmaLayoutAlign;
wrapper.figmaLayoutGrow = layoutConfig.figmaLayoutGrow;
```

**Fixed Code**:
```typescript
const layoutConfig = calculateLayoutConfig(wrapper);
wrapper.figmaLayoutMode = layoutConfig.layoutMode;
wrapper.figmaPrimaryAxisSizingMode = layoutConfig.primaryAxisSizingMode;
wrapper.figmaCounterAxisSizingMode = layoutConfig.counterAxisSizingMode;
wrapper.figmaLayoutWrap = layoutConfig.layoutWrap;
wrapper.figmaItemSpacing = layoutConfig.itemSpacing;
wrapper.figmaCounterAxisSpacing = layoutConfig.counterAxisSpacing;
// Inherit sizing behavior from wrapped child
wrapper.figmaLayoutSizingVertical = nodeWithoutMargin.figmaLayoutSizingVertical || layoutConfig.figmaLayoutSizingVertical;
wrapper.figmaLayoutSizingHorizontal = nodeWithoutMargin.figmaLayoutSizingHorizontal || layoutConfig.figmaLayoutSizingHorizontal;
wrapper.figmaLayoutAlign = nodeWithoutMargin.figmaLayoutAlign || layoutConfig.figmaLayoutAlign;
wrapper.figmaLayoutGrow = nodeWithoutMargin.figmaLayoutGrow || layoutConfig.figmaLayoutGrow;
```

## ✅ Why This Fix Works

1. **Child Already Correct**: The `nodeWithoutMargin` already has correct sizing from its own layout config
2. **Inheritance**: Wrapper inherits child's sizing behavior instead of using block defaults
3. **Fallback**: Uses layout config as fallback if child doesn't have sizing properties
4. **Minimal Impact**: Only changes sizing inheritance, maintains all other wrapper functionality
5. **Targeted**: Fixes the exact root cause without side effects

## 🧪 Expected Result

After fix:
- A_WRAPPER will have `figmaLayoutSizingHorizontal: 'HUG'` (inherited from child)
- A_WRAPPER will hug its content instead of filling horizontally
- Margin-to-padding conversion still works correctly
- All other wrapper functionality preserved

---
*Status: READY FOR IMPLEMENTATION - Root cause identified, fix designed*