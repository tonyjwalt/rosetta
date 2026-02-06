# JSON-to-Layers Figma Plugin: Bun/Turborepo Migration
## Spec Driven Development Document

**Document Version:** 1.0  
**Date:** February 5, 2026  
**Author:** Agent Tools Design Technology Team  
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State Analysis](#2-current-state-analysis)
3. [Migration Objectives](#3-migration-objectives)
4. [Technical Architecture](#4-technical-architecture)
5. [Implementation Plan](#5-implementation-plan)
6. [Testing & Validation](#6-testing--validation)
7. [Risk Assessment](#7-risk-assessment)
8. [Success Criteria](#8-success-criteria)

---

## 1. Executive Summary

### Purpose
Migrate the json-to-layers-figma-plugin from its current npm/Rollup-based architecture to a modern Bun/Turborepo monorepo structure following established patterns from the agent-tools-prototype-workspace and fidget-tokens workspaces.

### Scope
- **In Scope:**
  - Convert to Turborepo monorepo with Bun package manager/Bun runtime
  - Modularize source code into discrete packages
  - Migrate from Rollup to esbuild/bun bundler for plugin bundling
  - Migrate from Jest to Bun test runner
  - Add comprehensive JSDoc comments throughout
  - Preserve 100% of existing functionality
  - Maintain backwards compatibility with Figma plugin API
  
- **Out of Scope:**
  - New feature development
  - Changes to the Figma plugin manifest or capabilities
  - Demo app framework changes (keep Vite/React)

### Key Deliverables
1. Turborepo workspace configuration
2. Modular package structure with clear separation of concerns
3. Bun-based build and test infrastructure
4. Comprehensive documentation and code comments
5. All 401 existing tests passing with Bun test runner

### Benefits
- **Modularity:** Reusable packages for preprocessor, commands, types
- **Performance:** Faster builds with esbuild, faster tests with Bun
- **Maintainability:** Clear package boundaries, verbose documentation
- **Scalability:** Easy to add new packages or extend functionality
- **Consistency:** Aligned with team's established patterns

---

## 2. Current State Analysis

### 2.1 Current Project Structure

```
json-to-layers-figma-plugin/
├── src/                    # Monolithic source directory
│   ├── main.ts             # Plugin entry point
│   ├── core-processor.ts   # Main processing pipeline
│   ├── node-factory.ts     # Figma node creation
│   ├── types.ts            # All type definitions
│   ├── utils.ts            # Mixed utility functions (700+ lines)
│   ├── constants.ts        # Configuration constants
│   ├── error-handler.ts    # Error reporting system
│   ├── preprocessor/       # Data transformation (6 modules)
│   └── commands/           # Post-processing commands (5 modules)
├── plugin/                 # Figma plugin output
├── demo/                   # Separate React demo app
├── test/                   # Jest test suite (401 tests)
└── extractor/              # Browser extraction script
```

### 2.2 Current Technology Stack

| Component | Current | Target |
|-----------|---------|--------|
| Package Manager | npm 10.x | Bun 1.2.x |
| Build Tool | Rollup 4.x | esbuild via Bun |
| Test Runner | Jest 30.x | Bun test |
| TypeScript | 5.3.x | 5.7.x |
| Monorepo | None | Turborepo 2.x |
| Task Runner | npm scripts | Turbo + mise |

### 2.3 Current Module Dependencies

```
main.ts
├── core-processor.ts
│   ├── preprocessor/index.ts
│   │   ├── validation.ts
│   │   ├── units.ts
│   │   ├── layout.ts
│   │   ├── optimization.ts
│   │   └── css-conversion.ts
│   ├── node-factory.ts
│   ├── commands/index.ts
│   │   ├── positioning-command.ts
│   │   ├── grid-row-sizing-command.ts
│   │   ├── flex-sizing-command.ts
│   │   └── sizing-constraints-command.ts
│   └── error-handler.ts
├── ui-controller.ts
├── types.ts
├── utils.ts
└── constants.ts
```

### 2.4 Key Metrics

- **Source Files:** 18 TypeScript files
- **Lines of Code:** ~4,500 LOC (excluding tests)
- **Test Files:** 55 test files
- **Test Count:** 401 tests
- **Test Coverage:** 82.68%

---

## 3. Migration Objectives

### 3.1 Primary Goals

1. **Modularize into Packages:** Split monolithic src/ into focused packages
2. **Adopt Bun Toolchain:** Replace npm/Rollup/Jest with Bun equivalents
3. **Implement Turborepo:** Enable parallel builds and caching
4. **Enhance Documentation:** Add comprehensive JSDoc comments
5. **Preserve Functionality:** Zero regression in plugin behavior

### 3.2 Package Structure Target

```
json-to-layers-figma-plugin/
├── core/
│   └── plugin/                 # Main Figma plugin (publishable)
├── packages/
│   ├── @j2l/types/             # Type definitions
│   ├── @j2l/constants/         # Configuration constants
│   ├── @j2l/utils/             # Utility functions
│   ├── @j2l/preprocessor/      # Data transformation pipeline
│   ├── @j2l/commands/          # Post-processing command system
│   ├── @j2l/node-factory/      # Figma node creation
│   └── @j2l/configs/           # Shared TypeScript configs
├── demo/                       # Demo app (unchanged structure)
├── extractor/                  # Browser script (unchanged)
├── package.json                # Workspace root
├── turbo.json                  # Turborepo config
└── mise.toml                   # Task runner config
```

### 3.3 Non-Functional Requirements

- Build time: <5 seconds for full rebuild
- Test execution: <10 seconds for full suite
- Zero breaking changes to plugin output
- Maintain Figma plugin manifest compatibility

---

## 4. Technical Architecture

### 4.1 Target Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    core/plugin                              │
│              (Figma Plugin Entry Point)                     │
│                                                             │
│  main.ts → core-processor.ts → ui-controller.ts             │
└────────────────────┬────────────────────────────────────────┘
                     │ imports
        ┌────────────┼────────────┬────────────┐
        ▼            ▼            ▼            ▼
┌──────────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐
│@j2l/preproc  │ │@j2l/cmds │ │@j2l/node │ │ @j2l/utils   │
│              │ │          │ │ -factory │ │              │
│ validation   │ │ position │ │          │ │ parseColor   │
│ units        │ │ grid-row │ │ createFr │ │ toNumber     │
│ layout       │ │ flex-siz │ │ createTx │ │ fontCache    │
│ optimization │ │ sizing   │ │ createIm │ │ performance  │
│ css-convert  │ │          │ │          │ │              │
└──────┬───────┘ └────┬─────┘ └────┬─────┘ └──────┬───────┘
       │              │            │              │
       └──────────────┴────────────┴──────────────┘
                           │ imports
              ┌────────────┴────────────┐
              ▼                         ▼
       ┌─────────────┐          ┌──────────────┐
       │ @j2l/types  │          │@j2l/constants│
       │             │          │              │
       │ NodeData    │          │ PLACEHOLDER  │
       │ BoxModel    │          │ DASH_PATTERN │
       │ ProcessRes  │          │ BOUNDS       │
       │ Command     │          │ VALIDATION   │
       └─────────────┘          └──────────────┘
```

### 4.2 Package Responsibilities

| Package | Responsibility | Exports |
|---------|---------------|---------|
| `@j2l/types` | Type definitions only | Interfaces, type aliases |
| `@j2l/constants` | Immutable configuration | Frozen constant objects |
| `@j2l/utils` | Pure utility functions | parseColor, toNumber, etc. |
| `@j2l/preprocessor` | Data transformation | preprocessData() |
| `@j2l/commands` | Post-processing system | Command, PostProcessingQueue |
| `@j2l/node-factory` | Figma API wrappers | createFrame, createTextNode |
| `core/plugin` | Plugin orchestration | Plugin entry point |

### 4.3 Build Pipeline

```
Source (.ts)
    │
    ▼ (Bun build)
Package dist/ (.js + .d.ts)
    │
    ▼ (Turborepo orchestration)
core/plugin bundle
    │
    ▼ (esbuild IIFE bundle)
plugin/code.js (Figma-ready)
```

### 4.4 Dependency Graph

```
@j2l/types          ← No dependencies (leaf)
@j2l/constants      ← No dependencies (leaf)
@j2l/utils          ← @j2l/types, @j2l/constants
@j2l/preprocessor   ← @j2l/types, @j2l/constants, @j2l/utils
@j2l/commands       ← @j2l/types, @j2l/utils
@j2l/node-factory   ← @j2l/types, @j2l/constants, @j2l/utils
core/plugin         ← All packages
```

---

## 5. Implementation Plan

**Total Duration:** 5-7 days

### Phase 1: Workspace Foundation (Day 1)

#### Task 1.1: Initialize Turborepo Workspace
**Estimated Time:** 2 hours

Create root workspace configuration:

```json
// package.json
{
  "name": "@j2l/workspace",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "packageManager": "bun@1.2.20",
  "workspaces": ["core/*", "packages/*"],
  "scripts": {
    "build": "turbo run build",
    "test": "turbo run test",
    "clean": "turbo run clean",
    "check-types": "turbo run check-types"
  },
  "devDependencies": {
    "turbo": "^2.4.1",
    "@types/bun": "latest",
    "typescript": "^5.7.3"
  }
}
```

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", "out/**"],
      "cache": false
    },
    "check-types": {
      "dependsOn": ["^check-types"],
      "cache": false
    },
    "test": {
      "dependsOn": ["^test"],
      "cache": false
    },
    "clean": {
      "cache": false
    }
  }
}
```

#### Task 1.2: Create Shared TypeScript Config
**Estimated Time:** 1 hour

```json
// packages/@j2l-configs/typescript/base.tsconfig.json
{
  "compilerOptions": {
    "target": "ESNext",
    "lib": ["ESNext", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "moduleDetection": "force",
    "allowJs": true,
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true,
    "declaration": true,
    "declarationMap": true
  }
}
```

#### Task 1.3: Create mise.toml Task Runner
**Estimated Time:** 30 minutes

```toml
# mise.toml
[tools]
node = "24"
bun = "1.2.20"

[env]
DEBUG = "j2l:*"

[tasks.install]
run = "bun install --frozen-lockfile"

[tasks.build]
run = "turbo run build"
depends = ["install"]

[tasks.test]
run = "turbo run test"
depends = ["install"]

[tasks."test:watch"]
run = "bun test --watch"
depends = ["install"]
```

### Phase 2: Extract Type Packages (Day 2)

#### Task 2.1: Create @j2l/types Package
**Estimated Time:** 2 hours

Extract all type definitions from `src/types.ts`:

```typescript
// packages/@j2l-types/lib/index.ts
/**
 * @fileoverview Core type definitions for JSON-to-Layers plugin
 * @module @j2l/types
 */

export * from './node-data';
export * from './box-model';
export * from './processing';
export * from './commands';
export * from './accessibility';
```

```typescript
// packages/@j2l-types/lib/node-data.ts
/**
 * Core node data structure representing a DOM element
 * captured from the browser and transformed for Figma
 * 
 * @remarks
 * This interface is the primary data contract between:
 * - The browser extractor script
 * - The preprocessor transformation pipeline
 * - The Figma node factory
 */
export interface NodeData {
  /** Unique identifier for traceability (e.g., "node-42") */
  nodeId?: string;
  
  /** HTML tag name (e.g., "div", "button", "span") */
  tag?: string;
  
  /** Generated layer name for Figma */
  name?: string;
  
  // ... (full interface with JSDoc comments)
}
```

#### Task 2.2: Create @j2l/constants Package
**Estimated Time:** 1 hour

Extract constants with comprehensive documentation:

```typescript
// packages/@j2l-constants/lib/index.ts
/**
 * @fileoverview Centralized configuration constants
 * @module @j2l/constants
 */

/**
 * Placeholder colors for elements without loaded images
 * Used when actual image data is unavailable
 */
export const PLACEHOLDER_COLORS = {
  /** Gray placeholder for <img> elements */
  IMAGE: 'rgb(204, 204, 204)',
  /** Light gray for CSS background-image */
  BACKGROUND_IMAGE: 'rgb(230, 230, 230)',
  /** Light blue for SVG elements */
  SVG: 'rgb(243, 243, 255)'
} as const;

// ... (remaining constants with JSDoc)
```

### Phase 3: Extract Utility Package (Day 2-3)

#### Task 3.1: Create @j2l/utils Package
**Estimated Time:** 3 hours

Split the 700+ line utils.ts into focused modules:

```
packages/@j2l-utils/lib/
├── index.ts           # Re-exports
├── color.ts           # parseColor, isTransparent, parseGradient
├── number.ts          # toNumber, isPositiveNumber
├── font.ts            # validateFontAvailability, getFontStyle
├── shadow.ts          # parseBoxShadow, parseTextShadow
├── performance.ts     # PerformanceLogger, metrics
├── debug.ts           # debugNode, setDebugTargets
└── wrapper.ts         # needsNeutralWrapper, createNeutralWrapper
```

Example module with comprehensive comments:

```typescript
// packages/@j2l-utils/lib/color.ts
/**
 * @fileoverview Color parsing and validation utilities
 * @module @j2l/utils/color
 */

import type { RGB } from '@j2l/types';

/**
 * Parses a CSS color string into Figma RGB format
 * 
 * @param colorString - CSS color value (hex, rgb, rgba, named)
 * @returns Figma-compatible RGB object with values 0-1
 * 
 * @example
 * ```typescript
 * parseColor('#ff0000')     // { r: 1, g: 0, b: 0 }
 * parseColor('rgb(0,0,255)') // { r: 0, g: 0, b: 1 }
 * parseColor('transparent')  // { r: 0, g: 0, b: 0 } (with alpha 0)
 * ```
 * 
 * @remarks
 * Supports the following formats:
 * - Hex: #RGB, #RRGGBB, #RRGGBBAA
 * - RGB: rgb(r, g, b), rgba(r, g, b, a)
 * - Named colors: red, blue, transparent, etc.
 */
export function parseColor(colorString: string): RGB {
  // Implementation...
}
```

### Phase 4: Extract Core Packages (Day 3-4)

#### Task 4.1: Create @j2l/preprocessor Package
**Estimated Time:** 3 hours

Migrate preprocessor modules with enhanced documentation:

```
packages/@j2l-preprocessor/lib/
├── index.ts           # Main preprocessData() export
├── validation.ts      # Input validation, circular refs
├── units.ts           # CSS unit conversion
├── layout.ts          # Layout conflict resolution
├── optimization.ts    # Node optimization, margin collapse
└── css-conversion.ts  # CSS-to-Figma property mapping
```

#### Task 4.2: Create @j2l/commands Package
**Estimated Time:** 2 hours

```
packages/@j2l-commands/lib/
├── index.ts                    # Command interface, queue
├── positioning-command.ts      # Absolute positioning
├── grid-row-sizing-command.ts  # Grid fixes
├── flex-sizing-command.ts      # Flex container sizing
└── sizing-constraints-command.ts # HUG/FILL resolution
```

#### Task 4.3: Create @j2l/node-factory Package
**Estimated Time:** 2 hours

```
packages/@j2l-node-factory/lib/
├── index.ts           # Re-exports
├── frame.ts           # createFrame, applyLayout
├── text.ts            # addTextNode
├── image.ts           # createImageNode, createSVGNode
└── semantic.ts        # createButtonNode, createHeadingNode
```

### Phase 5: Plugin Integration (Day 4-5)

#### Task 5.1: Create core/plugin Package
**Estimated Time:** 3 hours

```
core/plugin/
├── package.json
├── tsconfig.json
├── build/
│   └── bundle.ts      # esbuild bundler script
├── src/
│   ├── main.ts        # Plugin entry point
│   ├── core-processor.ts
│   ├── ui-controller.ts
│   └── error-handler.ts
└── plugin/
    ├── manifest.json  # Unchanged
    ├── ui.html        # Unchanged
    └── code.js        # Generated bundle
```

```typescript
// core/plugin/build/bundle.ts
/**
 * Builds the Figma plugin bundle using esbuild
 * Outputs IIFE format for Figma compatibility
 */
import { build } from 'esbuild';
import { readFileSync } from 'fs';

const isDev = process.env.NODE_ENV === 'development';

await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  globalName: 'plugin',
  outfile: 'plugin/code.js',
  minify: !isDev,
  sourcemap: isDev,
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production')
  },
  plugins: [
    // Extractor injection plugin (port from Rollup)
  ]
});
```

#### Task 5.2: Update Package Imports
**Estimated Time:** 2 hours

Update all imports to use workspace packages:

```typescript
// Before
import { NodeData } from './types';
import { parseColor, toNumber } from './utils';
import { preprocessData } from './preprocessor/index';

// After
import type { NodeData } from '@j2l/types';
import { parseColor, toNumber } from '@j2l/utils';
import { preprocessData } from '@j2l/preprocessor';
```

### Phase 6: Test Migration (Day 5-6)

#### Task 6.1: Migrate Tests to Bun
**Estimated Time:** 4 hours

Convert Jest tests to Bun test format:

```typescript
// Before (Jest)
import { describe, test, expect } from '@jest/globals';

describe('parseColor', () => {
  test('parses hex colors', () => {
    expect(parseColor('#ff0000')).toEqual({ r: 1, g: 0, b: 0 });
  });
});

// After (Bun)
import { describe, test, expect } from 'bun:test';

describe('parseColor', () => {
  test('parses hex colors', () => {
    expect(parseColor('#ff0000')).toEqual({ r: 1, g: 0, b: 0 });
  });
});
```

#### Task 6.2: Distribute Tests to Packages
**Estimated Time:** 2 hours

Move tests to their respective packages:

```
packages/@j2l-utils/lib/color.test.ts
packages/@j2l-utils/lib/number.test.ts
packages/@j2l-preprocessor/lib/validation.test.ts
packages/@j2l-preprocessor/lib/units.test.ts
packages/@j2l-commands/lib/positioning-command.test.ts
core/plugin/src/core-processor.test.ts
```

#### Task 6.3: Create Test Runner Script
**Estimated Time:** 1 hour

```typescript
// scripts/test-all.ts
#!/usr/bin/env bun

const packages = [
  'packages/@j2l-types',
  'packages/@j2l-constants',
  'packages/@j2l-utils',
  'packages/@j2l-preprocessor',
  'packages/@j2l-commands',
  'packages/@j2l-node-factory',
  'core/plugin'
];

for (const pkg of packages) {
  console.log(`\n📦 Testing ${pkg}...`);
  const result = await Bun.spawn(['bun', 'test'], { cwd: pkg });
  // Handle results...
}
```

### Phase 7: Documentation & Cleanup (Day 6-7)

#### Task 7.1: Add JSDoc Comments
**Estimated Time:** 4 hours

Add comprehensive documentation to all public APIs:

```typescript
/**
 * Preprocesses raw JSON data into Figma-ready structure
 * 
 * @param data - Raw node data from browser extractor
 * @returns Normalized data ready for Figma node creation
 * 
 * @remarks
 * The preprocessing pipeline performs these transformations:
 * 1. Validates input and detects circular references
 * 2. Converts CSS units to pixels
 * 3. Resolves layout conflicts (flex vs grid vs block)
 * 4. Normalizes margins to wrapper nodes
 * 5. Optimizes images and merges adjacent text
 * 6. Generates semantic layer names
 * 
 * @example
 * ```typescript
 * const rawData = JSON.parse(extractorOutput);
 * const processed = preprocessData(rawData);
 * await processData(processed);
 * ```
 * 
 * @see {@link NodeData} for the data structure
 * @see {@link ProcessingResult} for the output format
 */
export function preprocessData(data: NodeData): NodeData {
  // Implementation...
}
```

#### Task 7.2: Update README Files
**Estimated Time:** 2 hours

Create README for each package and update root README.

#### Task 7.3: Clean Up Legacy Files
**Estimated Time:** 1 hour

- Remove old rollup.config.js
- Remove old jest.config.js
- Remove old package-lock.json
- Update .gitignore for new structure

---

## 6. Testing & Validation

### 6.1 Test Migration Checklist

| Test Category | Count | Migration Status |
|--------------|-------|------------------|
| Preprocessor tests | 89 | Move to @j2l/preprocessor |
| Utils tests | 45 | Move to @j2l/utils |
| Command tests | 67 | Move to @j2l/commands |
| Integration tests | 112 | Keep in core/plugin |
| Snapshot tests | 88 | Keep in core/plugin |
| **Total** | **401** | |

### 6.2 Validation Steps

1. **Build Validation:**
   ```bash
   bun run build
   # Verify plugin/code.js is generated
   # Verify no TypeScript errors
   ```

2. **Test Validation:**
   ```bash
   bun run test
   # All 401 tests must pass
   # Coverage must remain ≥82%
   ```

3. **Plugin Validation:**
   - Load plugin in Figma
   - Test with sample JSON data
   - Verify identical output to pre-migration

4. **Regression Testing:**
   - Run all snapshot tests
   - Compare plugin output before/after migration
   - Verify no visual differences in generated Figma nodes

### 6.3 Acceptance Criteria

- [ ] All 401 tests pass with Bun test runner
- [ ] Test coverage ≥82%
- [ ] Build completes in <5 seconds
- [ ] Tests complete in <10 seconds
- [ ] Plugin loads successfully in Figma
- [ ] Sample JSON produces identical Figma output
- [ ] No TypeScript errors or warnings

---

## 7. Risk Assessment

### Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Bun test API differences | Medium | Medium | Create compatibility shims if needed |
| esbuild bundle differences | Low | High | Compare output byte-for-byte |
| Figma API type conflicts | Low | Medium | Keep @figma/plugin-typings isolated |
| Circular dependency issues | Medium | Low | Use dependency graph validation |

### Mitigation Strategies

1. **Incremental Migration:** Migrate one package at a time, validate after each
2. **Parallel Testing:** Run both Jest and Bun tests during transition
3. **Output Comparison:** Compare plugin/code.js before and after migration
4. **Rollback Plan:** Keep original structure in git branch until validated

---

## 8. Success Criteria

### Functional Requirements

- [ ] All existing functionality preserved
- [ ] Plugin manifest unchanged
- [ ] Extractor script unchanged
- [ ] Demo app functional

### Non-Functional Requirements

- [ ] Build time <5 seconds
- [ ] Test execution <10 seconds
- [ ] All packages have README.md
- [ ] All public APIs have JSDoc comments
- [ ] Code coverage ≥82%

### Documentation Requirements

- [ ] Root README updated with new structure
- [ ] Each package has README.md
- [ ] Migration guide for contributors
- [ ] Updated development workflow docs

---

## Appendix A: Package.json Templates

### Root Workspace
```json
{
  "name": "@j2l/workspace",
  "private": true,
  "type": "module",
  "packageManager": "bun@1.2.20",
  "workspaces": ["core/*", "packages/*"],
  "engines": { "bun": "^1.2.20", "node": "~24" }
}
```

### Library Package Template
```json
{
  "name": "@j2l/package-name",
  "version": "1.0.0",
  "type": "module",
  "module": "out/index.js",
  "types": "out/lib/index.d.ts",
  "exports": {
    ".": {
      "import": "./out/index.js",
      "types": "./out/lib/index.d.ts"
    }
  },
  "scripts": {
    "clean": "rm -rf out",
    "build": "bun run build/out.ts",
    "check-types": "tsc -p tsconfig.json",
    "test": "bun test"
  }
}
```

---

## Appendix B: File Mapping

| Current Location | Target Location |
|-----------------|-----------------|
| src/types.ts | packages/@j2l-types/lib/*.ts |
| src/constants.ts | packages/@j2l-constants/lib/index.ts |
| src/utils.ts | packages/@j2l-utils/lib/*.ts |
| src/preprocessor/*.ts | packages/@j2l-preprocessor/lib/*.ts |
| src/commands/*.ts | packages/@j2l-commands/lib/*.ts |
| src/node-factory.ts | packages/@j2l-node-factory/lib/*.ts |
| src/main.ts | core/plugin/src/main.ts |
| src/core-processor.ts | core/plugin/src/core-processor.ts |
| src/ui-controller.ts | core/plugin/src/ui-controller.ts |
| src/error-handler.ts | core/plugin/src/error-handler.ts |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-05 | Design Technology Team | Initial document |

---

**End of Document**
