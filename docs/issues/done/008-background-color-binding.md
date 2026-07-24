# Background-color variable binding

## Parent

docs/prd/phase-2.md — Slice 3

## What to build

Extend variable binding to background-color. When a frame node has `cssVariables.backgroundColor` set, bind the frame's fill to a Figma COLOR variable using the same bind-or-create logic from slices 1 and 2.

This proves the binding logic generalizes beyond text color to frame fills, which use a different Figma API path (`fills` array paint binding vs text fill).

For frame fills, use `figma.variables.setBoundVariableForPaint(paint, 'color', variable)` to bind the paint's color to the variable while preserving the paint structure.

## Acceptance criteria

- [x] Capture a `<div style="background-color: var(--bg-surface)">` → frame fill shows variable binding in Figma
- [x] Existing variable matching works for background-color (same as text color)
- [x] If no `cssVariables.backgroundColor` is present, frame fill behaves as before (no regression)
- [x] Variable type is COLOR (not FLOAT)
- [x] Demo: capture a card component with a variable background → see binding in Figma's fill inspector

## Blocked by

- 006 (Bind one color variable end-to-end)
