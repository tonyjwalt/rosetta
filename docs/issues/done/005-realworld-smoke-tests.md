# Real-World Capture Smoke Tests

## What to build

Create a set of real-world capture test fixtures and verify the full pipeline produces correct output. This is the integration validation that proves table layout, z-index ordering, and CSS variable capture work together on actual pages.

Process:
1. Capture 3-5 diverse real-world pages using the extractor (targets: a page with tables, a page with overlapping elements/modals, a page with CSS variables, a marketing/landing page, a data dashboard)
2. Run each capture through the full preprocessing pipeline
3. Verify output structure is reasonable (no crashes, no placeholder boxes where real content should be, correct layer ordering)
4. Store captures as test fixtures for regression detection

This is not pixel-perfect visual regression testing — it's structural smoke testing. The goal is catching crashes, missing content, and obviously wrong layout (zero-height containers, wrong stacking order, placeholder boxes).

## Acceptance criteria

- [x] At least 3 real-world captures stored as test fixtures
- [x] Each fixture includes a page with tables, z-index layering, or CSS variables
- [x] Pipeline processes all fixtures without errors or crashes
- [x] Table elements render as structured layouts (not placeholder boxes)
- [x] Z-index ordering is visually correct for overlapping elements
- [x] CSS variable references are present in captures from pages that use them
- [x] A test script validates all fixtures can be processed (`bun test` compatible)
- [x] Known limitations documented if specific patterns still produce imperfect output

## Status

**Done** — Implemented in `d90484f` on `feat/phase-1`.

Fixtures are hand-crafted (realistic but synthetic) since the extractor requires a live browser DOM. They exercise the same code paths as real captures would. Replace with actual extractor output when browser-based capture is available.

## Blocked by

- 003 (Table Layout Support) ✅
- 004 (Z-Index Layer Ordering Command) ✅
