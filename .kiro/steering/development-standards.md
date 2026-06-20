---
inclusion: auto
description: "Use when writing code, debugging, or implementing features in this project."
---
# Rosetta - Development Standards

Project-specific conventions beyond general coding standards.

## Architecture Rules

- **Intrinsic properties** (colors, text, borders) → @rosetta-node-factory
- **Relationships** (positioning, sizing constraints, layout fixes) → @rosetta-commands
- **Data transformation** (CSS parsing, unit conversion, layout resolution) → @rosetta-preprocessor
- **Shared utilities** → @rosetta-utils (never duplicate across packages)

## Testing

- Package tests live in each package's `lib/__tests__/`
- Use `bun test` to run
- Always include `nodeId` in test node data for debugging
- Test both string and number inputs for CSS properties (the types allow either)

## Neutral Wrapper Pattern

Nodes requiring layout context (flex/grid) or positioning (absolute/fixed/sticky) get wrapped in a neutral container. This affects test assertions — check `result.children[0]` for the original node's properties when a wrapper is created.

## CSS Compliance

- Unit conversion must be context-aware (percentages need parent dimensions)
- Font weight fallback follows CSS spec: <400 looks lighter, 400-500 in range, >500 heavier
- Layout modes map to Figma's layoutMode/layoutWrap/sizing properties
- Sizing conflicts (HUG parent + FILL child) are resolved by converting child to HUG

## Command Execution Order

Commands run in dependency order:
SIZING_CONSTRAINTS → GRID_ROW_SIZING → FLEX_SIZING → POSITIONING
