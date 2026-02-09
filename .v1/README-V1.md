# JSON to Layers Figma Plugin - V1 Archive

This directory contains a complete, functional copy of the JSON to Layers plugin in its v1 state (pre-Bun/Turborepo migration).

## Purpose

This archive preserves the original npm/Rollup/Jest-based implementation for:
- Reference and comparison
- Rollback capability if needed
- Historical documentation
- Independent v1 development if required

## Structure

```
.v1/
├── src/                    # Original TypeScript source
├── test/                   # Jest test suite (401 tests)
├── plugin/                 # Figma plugin output
├── extractor/              # Browser extraction script
├── scripts/                # Debug and utility scripts
├── package.json            # npm dependencies and scripts
├── rollup.config.js        # Rollup bundler configuration
├── jest.config.js          # Jest test configuration
├── README.md               # Original project README
└── LIMITATIONS.md          # Known limitations

```

## Running V1 Standalone

### Prerequisites
- Node.js 18+ or 24+
- npm 10+

### Setup

1. Navigate to the v1 directory:
   ```bash
   cd .v1
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Build Commands

```bash
# Production build
npm run build

# Development build (with debug data)
npm run build:dev

# Watch mode
npm run watch
```

### Test Commands

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Granular snapshot testing
npm run test:layout
npm run test:visual
npm run test:structure
```

### Debug Commands

```bash
# Capture and preprocess debug sample
npm run debug:capture

# Archive debug files
npm run debug:archive

# Clean debug working files
npm run debug:clean
```

## Technology Stack

- **Package Manager**: npm 10.x
- **Build Tool**: Rollup 4.x
- **Test Runner**: Jest 30.x
- **TypeScript**: 5.3.x
- **Runtime**: Node.js

## Key Differences from V2 (Monorepo)

| Aspect | V1 (This Archive) | V2 (Current Monorepo) |
|--------|-------------------|----------------------|
| Structure | Monolithic | Modular packages |
| Package Manager | npm | Bun |
| Build Tool | Rollup | esbuild |
| Test Runner | Jest | Bun test |
| Monorepo | None | Turborepo |
| Task Runner | npm scripts | Turbo + mise |

## Loading in Figma

1. Build the plugin:
   ```bash
   npm run build
   ```

2. In Figma:
   - Go to Plugins > Development > Import plugin from manifest
   - Select `.v1/plugin/manifest.json`

## Notes

- This is a **read-only archive** - active development happens in the monorepo
- All 401 tests pass with Jest
- Plugin output is identical to v2 monorepo version
- Coverage: 82.68%

## Restoring V1 as Primary

If you need to restore v1 as the primary codebase:

```bash
# From project root
cp -r .v1/* .
npm install
npm run build
npm test
```

## Questions?

Refer to the main project README at the workspace root for current development practices.
