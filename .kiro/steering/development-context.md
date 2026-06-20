---
inclusion: always
---
# Rosetta - Project Context

Figma plugin that converts DOM captures (HTML or React) into Figma layers with CSS-accurate layout.

## Workspace Structure (Bun + Turborepo)

```
@rosetta/root
├── apps/demo/              # Vite/React demo & test platform
├── core/plugin/            # Main Figma plugin (esbuild bundle → plugin/code.js)
├── packages/
│   ├── @rosetta-types/         # Shared TypeScript interfaces
│   ├── @rosetta-constants/     # Configuration constants
│   ├── @rosetta-configs/       # Shared tsconfig presets
│   ├── @rosetta-utils/         # Utility functions
│   ├── @rosetta-preprocessor/  # CSS → Figma data transformation pipeline
│   ├── @rosetta-commands/      # Command pattern post-processing
│   ├── @rosetta-node-factory/  # Figma node creation
│   ├── @rosetta-react/         # React fiber extraction & component detection
│   └── @rosetta-analyzer/      # Static analysis & component registry
├── plugin/                 # Figma plugin output (code.js, ui.html, manifest.json)
├── extractor/              # Browser scripts (extractor.js, extractor-react.js)
├── config/                 # Component mappings JSON
├── docs/                   # Roadmap, sprint plans, research
├── doc/                    # Specs (migration, react component awareness)
└── .v1/                    # Archived pre-monorepo codebase (standalone)
```

## Package Dependency Graph

```
@rosetta-types          ← leaf
@rosetta-constants      ← leaf
@rosetta-utils          ← types
@rosetta-preprocessor   ← types, constants, utils
@rosetta-commands       ← types, utils
@rosetta-node-factory   ← types, utils, preprocessor
@rosetta-react          ← types
@rosetta-analyzer       ← types
core/plugin             ← all packages
apps/demo               ← types, utils, preprocessor
```

## Commands

```bash
bun run build         # Build all packages (Turborepo)
bun run test          # Run package tests (Turborepo)
bun run test:all      # All tests (packages + legacy)
bun run clean         # Clean outputs
bun run check-types   # TypeScript checks
```

## Processing Pipeline

1. **Extraction** — Browser script captures DOM → JSON (extractor.js or extractor-react.js)
2. **Preprocessing** — @rosetta-preprocessor transforms CSS data → Figma-ready properties
3. **Node Creation** — @rosetta-node-factory creates Figma nodes
4. **Post-Processing** — @rosetta-commands applies sizing constraints, positioning, grid fixes
5. **Output** — Figma layers with CSS-accurate layout
