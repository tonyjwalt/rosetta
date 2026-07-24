# Figma Gotchas — CSS→Figma Workarounds

Known cases where CSS concepts don't map directly to Figma properties and require structural workarounds. Indexed by category — load only what's relevant.

## Index

| Category | Gotcha | Pattern |
|----------|--------|---------|
| Alignment | `align-self` per-child override | Wrapper with `counterAxisAlignItems` |
| Sizing | Auto-layout child defaults to FILL | Must explicitly set `FIXED` |
| Sizing | HUG parent + FILL children = collapse | Children need explicit width or FIXED |

---

## Alignment

### `align-self` requires a wrapper (not `layoutAlign`)

**CSS**: `align-self: flex-end` on a child in a column flex container pushes it to the right.

**What doesn't work**: Setting `layoutAlign: MAX` on the child. Figma normalizes this to `INHERIT` or ignores it when the child has auto-layout or FIXED sizing.

**What works**: Alignment wrapper pattern:
1. Create a full-width wrapper (`layoutSizingHorizontal: FILL`, `layoutAlign: STRETCH`)
2. Set `counterAxisAlignItems: MAX` on the wrapper (or `MIN`/`CENTER`)
3. Move original node inside as a child with `layoutSizingHorizontal: FIXED` and its computed width
4. Set `widthCSS` to a pixel value on the inner node to prevent `FlexSizingCommand` from overriding to FILL

**Implementation**: `applyAlignSelfWrappers` in `@rosetta-preprocessor/lib/optimization.ts`

**Skip for**: `flex-start` (default alignment, no wrapper needed), `stretch`, `auto`

---

## Sizing

### Children in auto-layout default to FILL

**Behavior**: When you `appendChild` a frame into an auto-layout parent, Figma automatically sets `layoutSizingHorizontal: FILL` and `layoutAlign: STRETCH` on the child.

**Fix**: Explicitly set `layoutSizingHorizontal: 'FIXED'` after appending. The node-factory handles this when `figmaLayoutSizingHorizontal: 'FIXED'` is set in preprocessed data.

**Watch out for**: Post-processing commands (`FlexSizingCommand`) that override sizing after node creation. If a node shouldn't get FILL, ensure `widthCSS` is set to a pixel value so the command's enqueue condition (`widthCSS === 'auto' || !widthCSS`) doesn't match.

### HUG parent with FILL children = zero width

**Behavior**: A HUG container determines its width from children. If all children are FILL (which means "fill parent width"), there's a circular dependency — parent hugs children, children fill parent. Result: everything collapses to minimum width.

**Fix**: At least one child needs explicit width (FIXED) or HUG content, OR the parent needs FIXED/FILL sizing instead of HUG.

---

## Pipeline

### Diagnose CLI sends raw capture data to plugin

The plugin runs its own `preprocessData` internally. The diagnose CLI preprocesses locally for the `preprocessed.json` diagnostic artifact, but sends `capture.json` (raw) to the plugin via WebSocket. Never send pre-preprocessed data to the plugin — it will double-process.
