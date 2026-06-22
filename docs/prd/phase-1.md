# Phase 1: Layout Fidelity Stabilization

**Status: Complete**

## Problem Statement

Designers using Rosetta to bring AI-generated HTML sketches into Figma encounter incorrect or broken output for common real-world patterns. Tables render as placeholder boxes instead of structured layouts. Elements with z-index overlap in the wrong order. Flex containers sometimes collapse to zero height instead of hugging their content. CSS variable semantics are lost — everything becomes flat color values with no connection to a design token system.

These gaps erode trust in the tool and force manual correction work that Rosetta is supposed to eliminate.

## Solution

Stabilize the HTML→Figma pipeline so that captures from real-world pages produce visually accurate, well-structured Figma output. Specifically: render tables as proper row/cell layouts, respect z-index stacking order, fix flex collapse bugs, and capture CSS variable references for downstream variable binding (Phase 2).

## User Stories

1. As a designer, I want HTML tables to render as aligned rows and columns in Figma, so that I don't have to manually reconstruct tabular layouts.
2. As a designer, I want table cells to maintain their column widths across rows, so that the Figma output matches the visual structure of the source page.
3. As a designer, I want table headers (`<thead>`) to be visually grouped separately from table body rows, so that the layer hierarchy is navigable.
4. As a designer, I want elements with higher z-index to appear above elements with lower z-index in the Figma layer stack, so that overlapping elements look correct without manual reordering.
5. As a designer, I want dropdown menus and modals to layer correctly over page content, so that captured UI states render accurately.
6. As a designer, I want z-index ordering to respect DOM order as a tiebreaker when values are equal, so that sibling stacking is predictable.
7. As a designer, I want flex containers to size correctly around their children, so that cards, buttons, and layout sections don't collapse to zero height.
8. As a designer, I want flex items with flex-grow to fill available space without being crushed below their content size, so that the layout looks complete.
9. As a designer, I want CSS variable names preserved in the capture, so that the semantic relationship between design tokens and visual properties is maintained for Phase 2 variable binding.
10. As a designer, I want to capture arbitrary real-world pages (marketing sites, dashboards, documentation) and get a usable Figma starting point, so that I can quickly iterate on existing designs.
11. As a designer, I want clear feedback when something can't be rendered (e.g., an unsupported CSS feature), so that I know what to fix manually versus what's a bug.

## Implementation Decisions

### Module: Table Layout Support (`@rosetta-preprocessor`)

Modify `layout-rules.ts` and `layout.ts` to handle table display types as real layouts instead of grey box placeholders:

- `display: table` → VERTICAL auto-layout (stacks rows vertically)
- `display: table-row` → HORIZONTAL auto-layout (cells side-by-side)
- `display: table-cell` → FIXED width child (width taken from computed `getBoundingClientRect()`)
- `display: table-header-group` / `table-body` / `table-footer-group` → VERTICAL auto-layout (group wrapper)
- `display: table-caption` → keep existing block fallback

Column alignment is achieved by using the captured computed widths for each cell — the browser has already resolved the table layout algorithm. Rosetta trusts those values rather than reimplementing column width distribution.

### Module: Z-Index Layer Ordering (`@rosetta-commands`)

New command: `ZIndexOrderingCommand`. Executes after node creation, before other post-processing. For each parent frame with multiple children:

1. Read `zIndex` from the original NodeData for each child
2. Sort children by z-index (ascending — Figma's layer panel shows highest on top)
3. Preserve DOM order as tiebreaker for equal z-index values
4. Apply reordering via Figma's `parent.insertChild(index, node)` API

Full stacking context resolution (nested stacking contexts) is out of scope — sort within each parent frame only.

Command execution order becomes: Z_INDEX_ORDERING → SIZING_CONSTRAINTS → GRID_ROW_SIZING → FLEX_SIZING → POSITIONING

### Module: Flex Collapse Fix (`@rosetta-preprocessor` + `@rosetta-commands`)

Investigate the root cause of flex containers collapsing to zero. The current workaround converts `stretch` to `hug` when children have no explicit height. The proper fix likely involves:

- Ensuring `figmaPrimaryAxisSizingMode: 'AUTO'` (hug content) is set correctly for flex containers without explicit height
- Checking that `figmaLayoutSizingVertical` on children doesn't conflict with parent sizing
- Verifying the sizing-constraints command doesn't inadvertently override correct values

This requires diagnosis with real failing captures before a fix can be designed. The approach is: reproduce with a minimal capture → identify which preprocessing step produces incorrect sizing → fix at the source.

### Module: CSS Variable Capture (`extractor/extractor.js`)

Extend `getOriginalCSSValue()` to detect `var()` references and return structured data:

- For properties where the original CSS value contains `var(--name)`, capture both the variable name and the resolved computed value
- Store as `{ resolved: "rgb(37, 99, 235)", variable: "--color-primary" }` in the Capture
- Properties to target: color, background-color, border-color, fill, stroke, gap, padding (all sides), margin (all sides), font-size, font-family, border-radius, box-shadow, opacity

Extend `NodeData` in `@rosetta-types` with an optional `cssVariables` field:

```typescript
cssVariables?: Record<string, string>;  // property → variable name mapping
```

The node factory uses resolved values for rendering (Phase 1). Variable binding happens in Phase 2.

## Testing Decisions

Tests should verify external behavior — given a Capture input, does the preprocessor produce correct Figma-ready output? Don't test internal function calls or intermediate state.

### Modules to test:

**Table layout** (`@rosetta-preprocessor/lib/__tests__/`):
- Given a node with `display: table` containing `table-row` children with `table-cell` grandchildren, verify correct `figmaLayoutMode` assignments (VERTICAL for table, HORIZONTAL for rows, NONE for cells with fixed widths)
- Given cells with varying computed widths, verify widths are preserved
- Given a table with thead/tbody, verify grouping structure

**Z-index ordering** (`@rosetta-commands/lib/__tests__/`):
- Given children with z-index [3, 1, 2], verify reordering to [1, 2, 3]
- Given children with equal z-index, verify DOM order preserved
- Given children with no z-index set, verify no reordering occurs
- Given nested frames, verify ordering is per-parent (not global)

**Flex collapse** (`@rosetta-preprocessor/lib/__tests__/`):
- Given a flex column container with no explicit height and children with content, verify container gets `HUG` sizing
- Given flex items with flex-grow in a container with explicit height, verify items get `FILL` sizing
- Reproduce the specific collapse scenario and verify the fix

**CSS variable capture** (`extractor/` — manual verification + unit tests for the parsing logic):
- Given an element styled with `color: var(--primary)`, verify capture includes variable reference
- Given an element with inline style using `var()`, verify capture
- Given an element with no variable usage, verify no variable field emitted
- Given nested variables `var(--a, var(--b))`, verify outer variable name captured

### Prior art:
Existing tests in `@rosetta-preprocessor/lib/__tests__/` and `@rosetta-commands/lib/__tests__/` follow the pattern of constructing NodeData fixtures and asserting on preprocessor output or command effects.

## Out of Scope

- **Full table layout algorithm**: Column width recalculation, colspan/rowspan, border-collapse. We trust the browser's computed widths.
- **Full stacking context resolution**: Nested stacking contexts, `isolation: isolate`, `transform` creating stacking contexts. Sort within parent only.
- **Variable binding to Figma**: Capturing variable names is Phase 1; actually creating/binding Figma variables is Phase 2.
- **Component instantiation**: No Figma component matching in this phase.
- **Chrome extension**: Extraction remains manual (DevTools paste).
- **Performance optimization**: Not a concern at current capture sizes.
- **New display types beyond table**: No work on `ruby`, `contents`, etc.

## Further Notes

- The flex collapse issue requires reproduction with a real failing capture before implementation. The first task should be capturing a page that triggers the bug and creating a minimal test fixture.
- Table support quality depends on the extractor capturing all table-related elements (not just the table root). The current extractor walks all children recursively, so this should work — but needs verification with an actual table capture.
- CSS variable capture adds data to every Capture even when Phase 2 isn't built yet. This is intentional — existing captures can be re-used once variable binding ships.
