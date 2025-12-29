# Current Task: Display Type Resolution

## Problem
The layout system is missing **display type determination**. Currently, `calculateFigmaLayoutConfig()` assumes `node.display` is already set correctly, but there's no logic to:

1. **Set default display types** based on HTML node type (div=block, span=inline, etc.)
2. **Apply CSS display overrides** when specified
3. **Handle the cascade** properly

## Solution: Implement Display Type Resolution

**File to modify**: `src/preprocessor/layout.ts`

## Implementation Plan

### 1. Create `determineDisplayType()` function
```typescript
function determineDisplayType(node: NodeData): string {
  // Set default based on HTML node type
  const defaultDisplay = getDefaultDisplayType(node.type);
  
  // Apply CSS override if specified
  return node.display || defaultDisplay;
}
```

### 2. HTML Element Default Display Types
- **Block elements**: `div`, `p`, `h1-h6`, `section`, `article`, `header`, `footer`, `main`, `nav` → `display: block`
- **Inline elements**: `span`, `a`, `strong`, `em`, `code`, `small`, `b`, `i` → `display: inline`  
- **Inline-block elements**: `button`, `input`, `img`, `select`, `textarea` → `display: inline-block`

### 3. Update Layout Pipeline
- Call `determineDisplayType()` in `applyLayoutDefaults()`
- Set `node.display` to resolved value
- Use resolved display type in `calculateFigmaLayoutConfig()`

### 4. Layout Mode Mapping
- `display: block` → Figma `VERTICAL` layout
- `display: inline` → Handle as text or convert to inline-block
- `display: inline-block` → Figma `HORIZONTAL` + `WRAP` + `BASELINE`
- `display: flex` → Figma `HORIZONTAL`/`VERTICAL` based on flex-direction
- `display: grid` → Figma `GRID`

## Implementation Steps

1. **Add `getDefaultDisplayType()` helper function**
2. **Add `determineDisplayType()` function**  
3. **Update `applyLayoutDefaults()` to call display type resolution**
4. **Test with various HTML node types**
5. **Verify CSS overrides work correctly**

## Testing Strategy
- Test default display types for common HTML elements
- Test CSS display overrides (div with display: flex)
- Test layout mode mapping for each display type
- Verify no regressions in existing functionality

## Success Criteria
- [ ] All HTML elements get correct default display types
- [ ] CSS display overrides are applied correctly
- [ ] Layout modes are determined from resolved display types
- [ ] No regressions in existing layout functionality

## Next Task After Completion
Smart Sizing Detection (prevent HUG/FILL conflicts)