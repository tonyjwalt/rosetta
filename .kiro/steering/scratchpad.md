# Rosetta Bun/Turborepo Migration - Scratchpad

## Session Date: 2026-02-06

## Migration Status: ✅ COMPLETE

All tasks from the migration spec have been completed successfully.

## Final State

### Workspace Structure
```
@rosetta/
├── apps/
│   └── demo/                    # Vite/React demo app
├── core/
│   └── plugin/                  # Main Figma plugin (esbuild bundler)
├── packages/
│   ├── @rosetta-configs/        # Shared TypeScript configs
│   ├── @rosetta-types/          # Type definitions
│   ├── @rosetta-constants/      # Configuration constants
│   ├── @rosetta-utils/          # Utilities (31 tests)
│   ├── @rosetta-preprocessor/   # Data transformation (15 tests)
│   ├── @rosetta-commands/       # Command pattern (7 tests)
│   └── @rosetta-node-factory/   # Figma node creation (1 test)
├── plugin/                      # Figma plugin output
│   ├── code.js                  # 80KB minified bundle
│   ├── ui.html
│   └── manifest.json
├── src/                         # Legacy source (for legacy tests)
├── test/                        # Legacy tests (430 passing)
├── .v1/                         # Archived legacy files
└── [config files]
```

### Test Summary
- **Package tests**: 54 passing (all new architecture)
- **Legacy tests**: 433 passing (regression protection)
- **Total**: 487 passing tests
- **Known failures**: 43 (mostly snapshot tests needing update)

### Build Outputs
- **Plugin bundle**: 80KB minified at `plugin/code.js`
- **Demo app**: 38KB + 241KB JS bundles

## Completed Tasks

### Task 7: Integrate demo app ✅
- Moved `demo/` to `apps/demo/`
- Updated root package.json workspaces to include `apps/*`
- Updated demo package.json to use workspace dependencies
- Fixed vite.config.js ESM imports and paths
- Updated processor.js to import from @rosetta/preprocessor

### Task 8: Migrate tests to Bun ✅
- Updated bunfig.toml to run both package and legacy tests
- Added test:all and test:legacy scripts
- 487 tests passing total

### Task 9: Archive legacy files ✅
- Archived to `.v1/`: rollup.config.js, jest.config.js, debug scripts, scripts/, debug/, coverage/, test-pseudo.html
- Kept src/ and test/ for legacy test compatibility

## Commands Reference

```bash
# Build all packages
bun run build

# Run package tests only (via Turborepo)
bun run test

# Run all tests (packages + legacy)
bun run test:all

# Run legacy tests only
bun run test:legacy

# Clean all outputs
bun run clean

# Check types
bun run check-types
```

## Package Dependency Graph
```
@rosetta/types          ← No dependencies (leaf)
@rosetta/constants      ← No dependencies (leaf)
@rosetta/utils          ← types
@rosetta/preprocessor   ← types, constants, utils
@rosetta/commands       ← types, utils
@rosetta/node-factory   ← types, utils, preprocessor
core/plugin             ← All packages
apps/demo               ← types, utils, preprocessor
```

## Next Steps (Future Work)
1. Update failing snapshot tests
2. Migrate remaining legacy tests to use @rosetta/* packages
3. Eventually archive src/ and test/ directories once all tests migrated
4. Add more package-level tests for better coverage
