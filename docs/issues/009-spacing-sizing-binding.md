# Spacing and sizing variable binding (padding, gap, font-size)

## Parent

docs/prd/phase-2.md — Slice 4

## What to build

Extend variable binding to numeric properties: padding, gap, font-size, and border-radius. These use FLOAT-type Figma variables (not COLOR).

Properties to bind:
- `cssVariables.padding` (or individual sides: paddingTop, paddingRight, etc.) → frame padding
- `cssVariables.gap` → frame item spacing
- `cssVariables.fontSize` → text font size
- `cssVariables.borderRadius` → frame corner radius

For numeric bindings, use `node.setBoundVariable(field, variable)` with the appropriate field names:
- `'paddingTop'`, `'paddingRight'`, `'paddingBottom'`, `'paddingLeft'`
- `'itemSpacing'`
- `'fontSize'`
- `'topLeftRadius'`, `'topRightRadius'`, `'bottomLeftRadius'`, `'bottomRightRadius'`

Create FLOAT variables in "Rosetta Imports" with the resolved numeric value as the default.

## Acceptance criteria

- [ ] Capture a container with `padding: var(--spacing-4)` → frame padding shows variable binding
- [ ] Capture a flex container with `gap: var(--spacing-2)` → item spacing shows variable binding
- [ ] Capture text with `font-size: var(--text-lg)` → font size shows variable binding
- [ ] Created variables are FLOAT type (not COLOR)
- [ ] FLOAT variable default value matches the resolved computed value from the Capture
- [ ] Existing FLOAT variable matching works (find before create)
- [ ] Demo: capture a page using spacing tokens → see FLOAT variables in "Rosetta Imports" alongside COLOR variables

## Blocked by

- 007 (Bind to existing Figma variable when name matches)
