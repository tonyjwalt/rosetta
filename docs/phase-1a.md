# Phase 1A: Missing Display Types Support - Strategic Alignment

## Objective
Complete inventory and implement fallback strategies for all CSS display values to improve plugin robustness and user experience.

## Current State Analysis

### What We Know
- **Existing Support**: `block`, `flex`, `grid`, `inline-block`, `inline` are well-implemented in `src/layout-rules.ts`
- **Current Fallback**: Unknown display types fall back to `default` rule (layoutMode: 'NONE', FIXED sizing)
- **Architecture Ready**: `LAYOUT_RULES` object in `src/layout-rules.ts` can easily accommodate new display types
- **Error Handling**: Centralized system already logs unsupported features

### Current System Behavior (from code analysis)
- **Supported Display Types**: `root`, `block`, `inline-block`, `flex`, `inline`, `grid`, `default`
- **Fallback Mechanism**: `getLayoutRule()` returns `LAYOUT_RULES.default` for unknown display types
- **Default Behavior**: `layoutMode: 'NONE'`, `FIXED` sizing, no auto-layout
- **Silent Fallback**: No logging when unknown display types are encountered

### Investigation Needed
1. **Complete CSS Display Inventory**: Research all CSS display values (will put in separate file)
2. **Add Logging**: Unknown display types should be logged with element context
3. **Real-World Usage Patterns**: Focus on most common missing types first
4. **Implementation Strategy**: Grey box placeholders for complex types, simple fallbacks for others

## Proposed Implementation Strategy

### Tier 1 - Easy Fallbacks (Quick Wins)
- `list-item` → `block` + pseudo-bullet content ("• " or "1. " based on parent `<ol>` vs `<ul>`)
- `inline-table` → `inline-block` (reasonable visual approximation)
- `table-caption` → `block` with center alignment

### Tier 2 - Grey Box Placeholders (User Awareness)
- `table` / `table-row` / `table-cell` → Create placeholder frame with "Unsupported: display: table" text
- Shows user what's missing rather than silent fallback
- Maintains layout structure for manual fixing

### Tier 3 - Simple Fallbacks (Rare Cases)
- `table-header-group`, `table-footer-group`, `table-row-group` → `block`
- `table-column`, `table-column-group` → `block` (rarely used)

## Technical Implementation Plan

### Step 1: Complete Display Type Audit
- Research all CSS display values → Create `docs/DISPLAY_TYPES_AUDIT.md`
- Document current plugin behavior for each
- Identify priority order based on real-world usage

### Step 2: Add Logging for Unknown Display Types
- Modify `getLayoutRule()` in `src/layout-rules.ts` to log unknown display types
- Include element context (nodeId, type, etc.) in log messages
- Keep messages concise as requested

### Step 3: Implement Priority Display Types
- Add new entries to `LAYOUT_RULES` object in `src/layout-rules.ts`
- **Tier 1 (Easy)**: `list-item`, `inline-table`, `table-caption`
- **Tier 2 (Grey Box)**: `table`, `table-row`, `table-cell` → placeholder generation
- **Tier 3 (Simple)**: `table-*-group` → `block` fallback

### Step 4: Testing & Validation
- Add test cases for new display types in `test/layout-rules.test.ts`
- Verify fallback behaviors match expectations
- Test logging functionality

## Confirmed Alignment

1. **Scope**: Focus on most common display types first ✅
2. **Placeholder Strategy**: Grey box placeholders for complex types like `table` ✅
3. **List Item Handling**: Will detect `<ol>` vs `<ul>` parent for numbered vs bullet lists
4. **Error Messaging**: Keep messages concise ✅

## Progress Update

## Progress Update

### ✅ Step 1 Complete: Display Types Inventory & Alignment
- Created `docs/DISPLAY_TYPES_AUDIT.md` with complete CSS display types inventory
- **Confirmed Implementation**: 9 display types (table-related + list-item)
- **Skip Specialized**: `flow-root`, `contents`, `ruby-*`, `table-column*` (fallback + log only)

### 🔄 Step 2 Ready: Implementation Plan

#### Confirmed Display Types to Implement (9 total):
1. **`table`** → Grey box placeholder with "Unsupported: display: table" text
2. **`table-cell`** → Grey box placeholder with "Unsupported: display: table-cell" text
3. **`table-row`** → Grey box placeholder with "Unsupported: display: table-row" text
4. **`list-item`** → `block` layout + pseudo-bullet content ("• " for `<ul>`, "1. " for `<ol>`)
5. **`inline-table`** → Use `inline-block` layout rule (reasonable approximation)
6. **`table-caption`** → `block` layout + center alignment
7. **`table-header-group`** → `block` layout fallback
8. **`table-footer-group`** → `block` layout fallback
9. **`table-row-group`** → `block` layout fallback

#### Implementation Steps:
1. **Add Logging**: Modify `getLayoutRule()` in `src/layout-rules.ts` to log unknown display types
   - Format: `"Unsupported display type: [type] (element: [nodeId])"` 
   - Keep messages concise
   - Log once per unique display type per session

2. **Add Display Type Rules**: Add 9 new entries to `LAYOUT_RULES` object in `src/layout-rules.ts`
   - Grey box placeholders for: `table`, `table-cell`, `table-row`
   - Smart fallbacks for: `list-item`, `inline-table`, `table-caption`, `table-*-group`

3. **Helper Functions**: Add to `src/utils.ts`
   - `createPlaceholderNode()` for grey box generation
   - `detectListType()` for `<ol>` vs `<ul>` parent detection
   - `addPseudoBullet()` for list-item bullet/number content

4. **Test Cases**: Add to `test/layout-rules.test.ts`
   - Test each new display type returns correct layout rule
   - Test logging functionality for unknown types
   - Test helper functions for placeholders and pseudo-content

#### Files to Modify:
- `src/layout-rules.ts` - Add 9 new display type rules + logging
- `src/utils.ts` - Add helper functions for placeholders and pseudo-content
- `test/layout-rules.test.ts` - Add test cases for new display types

#### Architecture Notes:
- **Grey Box Strategy**: Create frame with light grey background + text node
- **List Item Strategy**: Use `block` rule as base + prepend bullet/number to text content
- **Fallback Strategy**: Simple display types use existing layout rules (block, inline-block)
- **Logging Strategy**: Log unknown types with element context, keep messages concise

**Ready for implementation - all requirements and approach confirmed.**

## Success Criteria

- [x] Complete inventory of all CSS display values documented
- [ ] Add logging for unknown display types (no more silent failures)
- [ ] Implement 9 confirmed display types with appropriate fallback strategies
- [ ] Grey box placeholders for complex types (`table`, `table-cell`, `table-row`)
- [ ] Smart fallbacks for simple types (`list-item`, `inline-table`, `table-caption`, `table-*-group`)
- [ ] Helper functions for placeholder generation and pseudo-content
- [ ] Test coverage for all new display type scenarios
- [ ] Specialized types (`flow-root`, `contents`, `ruby-*`) fallback to default + log

## Files to be Modified

- [x] `docs/DISPLAY_TYPES_AUDIT.md` - Complete inventory (created)
- [ ] `src/layout-rules.ts` - Add 9 new display type mappings + logging in `getLayoutRule()`
- [ ] `src/utils.ts` - Helper functions: `createPlaceholderNode()`, `detectListType()`, `addPseudoBullet()`
- [ ] `test/layout-rules.test.ts` - Test cases for new display types and logging

## Estimated Timeline
- **Day 1**: Complete audit, document current state, implement easy fallbacks
- **Day 2**: Implement placeholder system, add comprehensive tests, validate with real samples

Ready to proceed with this approach?