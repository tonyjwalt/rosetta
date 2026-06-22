# Rosetta

A toolchain that translates web UI (HTML or React) into editable Figma layers with CSS-accurate layout, variable binding, and component instantiation.

## Language

**Capture**:
The JSON artifact produced by extraction. Contains node hierarchy, computed styles, layout data, and optionally React component metadata or CSS variable references.
_Avoid_: payload, output, data dump

**Extraction**:
The browser-side process of walking the DOM or React fiber tree to produce a Capture.
_Avoid_: scraping, crawling

**Preprocessing**:
Transforming a Capture into Figma-ready data — unit conversion, layout conflict resolution, sizing decisions.
_Avoid_: parsing, normalization

**Node Creation**:
Generating Figma layers (frames, text, rectangles) from preprocessed data. Includes variable binding and component instantiation when metadata is available.
_Avoid_: rendering, drawing

**Post-Processing**:
Command-pattern operations applied after node creation to fix sizing constraints, positioning, grid layout, and layer ordering that require the full tree to exist first.
_Avoid_: cleanup, fixup pass

**Variable Binding**:
Connecting a CSS variable reference in the Capture to a Figma variable. If the variable exists in the file, bind to it. If not, create it in the "Rosetta Imports" collection, then bind.
_Avoid_: token mapping, style linking

**Component Instantiation**:
Matching a node (via React metadata or explicit annotation) to a Figma component in the file's libraries and inserting an instance instead of rendering raw layers.
_Avoid_: component detection, pattern matching

**Extractor**:
A browser script (run in DevTools or by the Chrome extension) that performs extraction. Two variants: DOM extractor (`extractor.js`) and React fiber extractor (`extractor-react.js`).
_Avoid_: capture script, scraper

## Relationships

- An **Extractor** produces exactly one **Capture**
- A **Capture** flows through **Preprocessing** → **Node Creation** → **Post-Processing**
- **Variable Binding** and **Component Instantiation** happen during **Node Creation**
- The Figma plugin processes any **Capture** regardless of which **Extractor** produced it

## Example dialogue

> **Dev:** "When a designer runs the **Extractor** on a React page, does the **Capture** include component names?"
> **Domain expert:** "Yes — the fiber extractor enriches the **Capture** with React metadata. The DOM extractor doesn't. But **Node Creation** handles both — it checks for component metadata and does **Component Instantiation** if present, otherwise renders layers."

> **Dev:** "What if a CSS variable in the **Capture** doesn't exist in the Figma file?"
> **Domain expert:** "**Variable Binding** creates it in the 'Rosetta Imports' collection. The designer can reorganize later."

## Flagged ambiguities

- "component" was ambiguous between React component (source) and Figma component (target) — resolved: **Component Instantiation** specifically means creating a Figma component instance. React component metadata is just data in the Capture.
- "mode" was used in the original spec to describe HTML vs React toggling in the plugin UI — resolved: the plugin is extraction-agnostic. The Chrome extension (or manual script choice) determines extraction strategy, not the Figma plugin.
