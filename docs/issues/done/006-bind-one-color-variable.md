# Bind one color variable end-to-end

## Parent

docs/prd/phase-2.md — Slice 1

## What to build

The thinnest vertical path through variable binding: capture a single text color CSS variable, pass it through the pipeline, and bind it to a Figma variable at node creation time.

During node creation in `@rosetta-node-factory`, when a text node has `cssVariables.color` set:
1. Find or create a "Rosetta Imports" variable collection
2. Find or create a COLOR variable with the name from `cssVariables.color` (strip `--` prefix)
3. Set the resolved color value on the text fill (so it looks correct)
4. Bind the fill to the Figma variable via `setBoundVariable`

The resolved color value must still be applied regardless — variable binding is additive. If binding fails, the node renders correctly with the flat value.

## Acceptance criteria

- [x] Capture a `<p style="color: var(--my-red)">Hello</p>` → JSON includes `cssVariables: { "color": "--my-red" }`
- [x] Paste into Figma plugin → text node renders with correct color
- [x] Select text node in Figma → color field shows variable binding (not just a flat hex)
- [x] Figma's local variables panel shows "Rosetta Imports" collection with a `my-red` variable
- [x] Running the plugin a second time reuses the existing "Rosetta Imports" collection (no duplicate)
- [x] If `cssVariables` is absent, behavior is unchanged (no regression)

## Blocked by

None - can start immediately
