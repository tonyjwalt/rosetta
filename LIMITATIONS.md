# Rosetta — Known Limitations

Rosetta converts an HTML capture into CSS-accurate, editable Figma layers. It produces a faithful
*static* reconstruction of what the browser rendered. This document lists what it does **not** do, so
you know what to touch up by hand after import. It reflects the current `main` build.

For the broader feature roadmap, see `docs/ROADMAP.md`.

## What is supported

So the limitations below are read in context, Rosetta currently handles:

- **Layout:** Flexbox, CSS Grid (including `repeat(auto-fit, minmax(...))`), block, inline-block, and the
  full `table` display family, plus absolute/relative positioning and z-index layer ordering.
- **Fills & effects:** solid colors, linear/radial gradients, background images, opacity, border-radius,
  box-shadow.
- **Typography:** font-family parsing with fallback chains, CSS-compliant font-weight mapping (100–900),
  line-height, letter-spacing, basic underline/strikethrough.
- **Borders:** solid and basic dashed.
- **Design tokens:** CSS variables are captured and bound to Figma variables (COLOR and FLOAT), binding to
  existing variables when names match, otherwise creating them in a "Rosetta Imports" collection.
- **Structure:** semantic HTML elements, pseudo-elements (`::before` / `::after`), inline text nodes.

## Known behavioral limitations

**Flex item crushing**
Flex items with `flex-grow` can appear crushed (smaller than their content) inside constrained
containers. This is a Figma auto-layout constraint: parents do not recalculate to accommodate a child's
minimum content size, mirroring CSS `flex-shrink` behavior when space is insufficient. Adjust the item's
sizing or the parent container manually in Figma.

**Inline text spacing**
Figma trims leading/trailing whitespace from text-node bounding boxes even in HUG mode. In mixed inline
content (e.g. `text <span>element</span> text`), boundary spaces between adjacent inline nodes may be
dropped, making text look crammed. Add spacing manually where needed.

## Figma API constraints

These are limits of the Figma Plugin API, not of the pipeline:

- **Text decoration styling** — only basic UNDERLINE / STRIKETHROUGH. No custom color, thickness, style
  (dashed/dotted), or offset.
- **Border styles** — solid and a simple dashed pattern only. No dotted, double, groove/ridge/inset/outset,
  no custom dash patterns, and a single border color per node (not per-side).
- **Fonts** — no loading of external/custom web fonts. Missing fonts fall back through the chain to Inter
  Regular. Symbol glyphs (U+2190–27BF) are forced to a symbol font because Figma does not auto-fallback for
  glyph coverage the way browsers do.

## Not yet supported

Deferred features — captured for completeness, not currently applied to the output:

- **CSS transforms** (rotate, scale, skew, translate).
- **CSS filters** (blur, brightness, contrast, etc.).
- **Transitions, animations, keyframes** — Rosetta captures a single static state.
- **SVG** — rendered as a placeholder box; SVG markup is not serialized and its children are not walked.
- **JSX / React mode** — the plugin UI shows a "Soon" JSX toggle; only HTML capture is available today.
  React component instantiation is planned (see roadmap Phase 3).

## Extraction caveats

Because captures are produced by walking the live DOM in the browser:

- **Not captured:** `color` on non-text elements, `visibility`, `outline`, `cursor`, `float`,
  `aspect-ratio`, `object-fit`, per-corner border radii, per-side border colors, and `SELECT`/`OPTION`
  text.
- **Cross-origin stylesheets** are skipped — rules served from a different origin cannot be read, so styles
  defined only there are not recovered.
- **No cascade/specificity resolution** — the extractor takes the first matching rule for an authored value
  rather than resolving full CSS specificity. Highly specific overrides may not be picked up.

## Working around limitations

Rosetta's philosophy is "create as close to the capture as possible, then let the user finish manually."
When something above can't be reproduced, the plugin still imports everything it can and reports what was
skipped or substituted in its results summary, so the manual cleanup is small and visible.
