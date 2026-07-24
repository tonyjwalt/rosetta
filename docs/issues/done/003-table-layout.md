# Table Layout Support

## What to build

Replace the grey-box placeholder handling for `display: table` elements with actual layout rendering. Tables should render as structured row/cell layouts using Figma auto-layout, with column widths taken from the browser's computed dimensions.

Layout mapping:
- `display: table` → VERTICAL auto-layout (stacks rows)
- `display: table-row` → HORIZONTAL auto-layout (cells side-by-side)
- `display: table-cell` → Fixed-width child (width from captured `getBoundingClientRect()`)
- `display: table-header-group` / `table-row-group` / `table-footer-group` → VERTICAL auto-layout (group wrapper)
- `display: table-caption` → keep existing block fallback

Changes needed:
1. Update `layout-rules.ts` — replace `NONE`/`FIXED` rules for table types with proper auto-layout configurations
2. Update `layout.ts` — remove the "Unsupported: display: table" text replacement logic for table/table-row/table-cell
3. Ensure table cells use their captured computed width as a fixed dimension (not HUG or FILL)

Column alignment across rows works because the extractor captures each cell's actual computed width from the browser — the browser already resolved the table layout algorithm.

## Acceptance criteria

- [x] A `display: table` node renders as a vertical auto-layout frame (not a grey placeholder)
- [x] `table-row` children render as horizontal auto-layout frames
- [x] `table-cell` children render with fixed widths matching their captured computed widths
- [x] Cells across different rows align visually (same column widths)
- [x] `thead`/`tbody`/`tfoot` group wrappers render as vertical layout containers
- [x] Table content (text in cells) is preserved and visible
- [x] No regression for non-table display types
- [x] Tests added to `@rosetta-preprocessor/lib/__tests__/` covering table layout scenarios

## Status

**Done** — Implemented in `cf72bab` on `feat/phase-1`.

## Blocked by

None - can start immediately
