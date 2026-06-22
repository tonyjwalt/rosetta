# Z-Index Layer Ordering Command

## What to build

Add a new post-processing command that reorders child layers within each parent frame according to their z-index values. Without this, layers render in DOM order regardless of z-index, causing overlapping elements (dropdowns, modals, stacked cards) to appear in the wrong visual order.

Implementation:
- New `ZIndexOrderingCommand` in `@rosetta-commands` following the existing command pattern
- For each parent frame with multiple children: sort children by z-index ascending (Figma renders last child on top), preserving DOM order as tiebreaker for equal values
- Use Figma's `parent.insertChild(index, node)` to reorder
- Only reorder when at least one child has an explicit z-index that differs from siblings
- Skip frames where all children have equal or unset z-index (no-op optimization)

Command execution order: Z_INDEX_ORDERING → SIZING_CONSTRAINTS → GRID_ROW_SIZING → FLEX_SIZING → POSITIONING

Scope: sort within each parent frame only. Full stacking context resolution (nested contexts, `isolation: isolate`, transforms creating stacking contexts) is out of scope.

## Acceptance criteria

- [x] Children with z-index [3, 1, 2] are reordered to [1, 2, 3] in the Figma layer stack
- [x] Children with equal z-index values maintain DOM order
- [x] Children with no z-index set are not reordered
- [x] Reordering is per-parent (not global across the entire tree)
- [x] Existing post-processing commands are unaffected (no regression)
- [x] Command registered in the command queue and executes in the correct order
- [x] Tests added to `@rosetta-commands/lib/__tests__/` covering ordering scenarios

## Blocked by

None — completed in `e35ae58`
