# CSS Variable Capture in Extractor

## What to build

Extend the extractor to capture CSS variable references alongside resolved computed values. When a CSS property's applied value uses `var(--name)`, capture both the variable name and the resolved value. This preserves semantic token information in the Capture for downstream variable binding (Phase 2).

The extractor's existing `getOriginalCSSValue()` function already walks matched stylesheet rules and returns original CSS values — extend this to detect `var()` patterns and extract the variable name.

Properties to capture variables for: color, background-color, border-color, gap, padding (all sides), margin (all sides), font-size, font-family, border-radius, opacity, box-shadow, fill, stroke.

Store variable references as a flat map on each node: `{ "color": "--color-primary", "backgroundColor": "--bg-surface" }`.

## Acceptance criteria

- [ ] Given an element styled with `color: var(--primary)`, the Capture includes `cssVariables: { "color": "--primary" }`
- [ ] Given an element with inline style using `var(--x)`, the variable name is captured
- [ ] Given an element with no variable usage, no `cssVariables` field is emitted
- [ ] Given a shorthand variable like `padding: var(--spacing-4)`, the variable name is captured
- [ ] Resolved computed values continue to work exactly as before (no regression)
- [ ] Cross-origin stylesheet errors are handled gracefully (skip, don't crash)

## Blocked by

None - can start immediately
