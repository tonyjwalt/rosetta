---
name: rosetta-diagnose
description: Visual diagnosis loop for Rosetta's HTML→Figma pipeline. Use when comparing source HTML to Figma output, debugging layout/sizing issues, or building new CSS capabilities test-first. Triggered by "diagnose", "compare", "why does this look wrong", or "let's test [CSS feature]".
---

# Rosetta Diagnose

A tight feedback loop for finding and fixing visual discrepancies between source HTML and Figma output. Three modes: diagnose an existing page, isolate a specific bug, or build a new capability.

## Mode Selection

Ask which mode applies:

1. **Diagnose** — user has an HTML file that doesn't look right in Figma
2. **Isolate** — a specific bug was identified; build a minimal reproduction
3. **Build** — no HTML exists yet; create one to drive a new CSS→Figma capability

## Phase 1 — Capture

Run the diagnose CLI to produce artifacts:

```bash
bun run diagnose <path-to-html-file>
```

If **Build** mode and no HTML exists, create a minimal fixture first at `debug/fixtures/<feature-name>.html`. Focus on the one CSS pattern being tested — no decoration, just the structure.

**Completion criterion:** `debug/diagnose/` contains `source.png`, `capture.json`, `preprocessed.json`, and (if plugin is running) `figma.png`.

## Phase 2 — Compare

Look at `source.png` and `figma.png` side by side. Identify every visual discrepancy. Classify each:

| Category | Signal |
|----------|--------|
| Missing content | Text, images, or elements absent |
| Wrong color | Fill/text color doesn't match source |
| Wrong sizing | Element too wide, too tall, collapsed, or stretched |
| Wrong alignment | Content pushed to wrong edge or not distributed correctly |
| Wrong spacing | Gaps between elements too large, too small, or absent |
| Layout structure | Flex/grid direction wrong, items not wrapping, wrong axis |

For sizing and layout issues: fetch the Figma node tree via REST API and inspect the relevant frames' properties — `layoutMode`, `primaryAxisSizingMode`, `counterAxisSizingMode`, `layoutSizingHorizontal`, `layoutSizingVertical`, `itemSpacing`, padding.

```bash
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" \
  "https://api.figma.com/v1/files/<FILE_KEY>/nodes?ids=<NODE_ID>&depth=6"
```

**Completion criterion:** A list of discrepancies with category, the Figma node path where each occurs, and the property values that look wrong.

## Phase 3 — Trace

For each discrepancy, trace backwards through the pipeline:

1. **Figma node** — what properties does it have? (from Phase 2 inspection)
2. **Preprocessed data** — find the same node in `preprocessed.json` by `nodeId`. What did the preprocessor decide? Does it match what Figma shows?
3. **Capture data** — find the same node in `capture.json`. Was the source data correct? Does it reflect what the CSS actually says?

Classify the root cause:

| Layer | Meaning |
|-------|---------|
| Extraction | Capture data is wrong or incomplete |
| Preprocessing | Capture is correct but preprocessor made wrong layout decision |
| Node creation | Preprocessed data is correct but Figma API was called wrong |
| Figma limitation | No 1:1 mapping exists; a judgment call is needed |

**Figma-specific context:** Figma uses HUG (content-sized) and FILL (stretch to parent) for sizing. CSS has no exact equivalent — `width: auto` can mean either depending on context. Flex children with `flex-grow` become FILL; containers with no explicit width that contain only sized children become HUG. These translations are judgment calls in the preprocessor.

**Completion criterion:** Each discrepancy has a root cause layer and a specific property/decision that's wrong.

## Phase 4 — Fix

For each root cause:

1. **Write a failing test** at the correct seam (preprocessor for layout decisions, node-factory for creation bugs, extractor test for capture bugs).
2. **Confirm it fails** for the right reason.
3. **Implement the fix** — minimal change.
4. **Confirm it passes.**
5. **Rebuild the plugin:** `bun build/bundle.ts` (from `core/plugin/`)
6. **Re-run diagnose** against the same HTML to verify visually.

If **Isolate** mode: before step 1, create a minimal HTML file at `debug/fixtures/<bug-name>.html` that reproduces just this one issue. Use it for the test fixture.

If **Build** mode: the failing test IS the spec for the new capability. Write the test based on what the HTML fixture should produce, then make it pass.

**Completion criterion:** Test passes, plugin rebuilt, re-run of diagnose shows the discrepancy resolved.

## Phase 5 — Commit

```bash
git add -A && git commit -m "<type>: <description>

<root cause explanation>"
```

Commit message states the root cause layer and what was wrong — so the next debugger learns.

## Figma–CSS Translation Reference

Common judgment calls:

| CSS | Figma | Notes |
|-----|-------|-------|
| `display: flex; flex-direction: row` | layoutMode: HORIZONTAL | |
| `display: flex; flex-direction: column` | layoutMode: VERTICAL | |
| `width: auto` (flex child) | layoutSizingHorizontal: HUG | Unless flex-grow > 0, then FILL |
| `width: 100%` | layoutSizingHorizontal: FILL | Only valid if parent has auto-layout |
| `flex-grow: 1` | layoutGrow: 1, sizing: FILL | |
| `align-items: flex-end` | counterAxisAlignItems: MAX | |
| `justify-content: flex-end` | primaryAxisAlignItems: MAX | |
| `align-self: flex-end` | layoutAlign: MAX | Per-child override |
| `gap: 8px` | itemSpacing: 8 | |
| `overflow: hidden` | clipsContent: true | |
| `position: absolute` | Handled by PositioningCommand post-processing | |
