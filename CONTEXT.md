# JSON to Layers Plugin - Context Reference

## Current Project State

### Architecture Overview
- **Main Plugin**: `plugin/code.ts` (bundled from `src/` modules)
- **Build System**: Custom bundler (`scripts/build-bundle.js`) that concatenates TypeScript modules
- **Testing**: Jest with TypeScript support, 88% coverage
- **Preprocessing**: 11-step pipeline in `src/preprocessor.ts`

### Key Modules
1. **`src/preprocessor.ts`**: Main preprocessing pipeline with `preprocessData()` function
2. **`src/utils.ts`**: Centralized utility functions (98.36% test coverage)
3. **`src/types.ts`**: TypeScript interfaces supporting `string | number` for CSS properties
4. **`src/node-factory.ts`**: Figma node creation logic
5. **`src/main.ts`**: Plugin entry point and UI handling

### Preprocessing Pipeline (11 Steps)
1. **convertUnits**: CSS units to pixels with parent context
2. **resolveLayoutConflicts**: Flex wins over float, normalize positioning
3. **normalizeMargins**: Convert margins to wrappers for Figma compatibility
4. **collapseMargins**: CSS margin collapse between adjacent elements
5. **removeInvisibleNodes**: Safe removal preserving layout-impacting nodes
6. **optimizeLayout**: Flatten unnecessary nesting
7. **normalizeBoxModel**: Clean up padding/margin values
8. **optimizeText**: Text node consolidation
9. **generateLayerNames**: Intelligent naming based on content
10. **validateBounds**: Ensure reasonable dimensions
11. **cleanupProperties**: Remove default/invalid values

### Critical Implementation Details

#### Font Weight System
- CSS-compliant fallback: <400 looks lighter first, 400-500 looks in range, >500 looks heavier
- Supports all 9 standard weights (100-900)
- Located in `src/utils.ts`

#### CSS Unit Conversion
- Context-aware percentage conversion using parent dimensions
- Supports px, %, em, rem, vw, vh units
- `convertUnits()` and `convertToPixels()` functions in preprocessor

#### Type Safety
- Helper functions: `isPositiveNumber()`, `toNumber()` for string/number conversion
- NodeData interface supports `string | number` for CSS properties
- Centralized in `src/utils.ts` to avoid build duplicates

#### Build System Constraints
- Custom bundler concatenates files, requiring centralized shared functions
- Figma plugin files excluded from Jest coverage due to type conflicts
- TypeScript compilation to `plugin/code.js`

### Test Coverage Status
- **Overall**: 88% coverage
- **utils.ts**: 98.36% coverage (26/26 functions tested)
- **preprocessor.ts**: Comprehensive test suite with 26 tests
- **Excluded**: Figma plugin files (main.ts, node-factory.ts) due to type conflicts

### Recent Fixes
- ✅ Duplicate function implementations resolved
- ✅ TypeScript compilation errors fixed
- ✅ Build system working correctly
- ✅ Margin collapse step ordering fixed
- ✅ Font weight fallback system implemented
- ✅ CSS unit conversion with parent context

### Known Issues & Limitations
- **Flex Margin Behavior**: Margin wrappers conflict with flex layout (roadmap item)
- **Font Availability**: No validation of font availability before loading
- **Visual Regression Testing**: Not yet implemented (planned MCP-based)

### Development Commands
```bash
npm run build    # Compile TypeScript
npm run watch    # Auto-compile on changes
npm run test     # Run Jest tests
npm run lint     # ESLint
```

### File Structure
```
json-to-layers/
├── src/                    # Source modules
│   ├── preprocessor.ts     # Main preprocessing pipeline
│   ├── utils.ts           # Centralized utilities
│   ├── types.ts           # TypeScript interfaces
│   ├── node-factory.ts    # Figma node creation
│   └── main.ts            # Plugin entry point
├── plugin/                # Figma plugin files
│   ├── code.ts           # Bundled source (generated)
│   ├── code.js           # Compiled JavaScript
│   ├── ui.html           # Plugin UI
│   └── manifest.json     # Plugin manifest
├── test/                  # Test files
│   ├── preprocessor.test.ts
│   ├── utils.test.ts
│   └── fixtures/         # Test data
└── scripts/
    └── build-bundle.js   # Custom build script
```

### Next Priority Items
1. Fix flex margin behavior (wrapper conflicts)
2. Implement visual regression testing with MCP
3. Add font availability validation
4. Optimize for large JSON structures
5. Add progress indicators for imports

## Quick Reference Commands

### Common Tasks
- **Add new utility function**: Add to `src/utils.ts` + test in `test/utils.test.ts`
- **Modify preprocessing**: Update `src/preprocessor.ts` + test in `test/preprocessor.test.ts`
- **Fix build errors**: Check for duplicate functions, centralize in utils.ts
- **Update types**: Modify `src/types.ts` for new CSS properties

### Testing New Features
```bash
npm run test -- --watch          # Watch mode
npm run test -- --coverage       # Coverage report
npm run test -- utils.test.ts    # Specific test file
```

### Debugging Build Issues
1. Check `plugin/code.ts` for duplicate function declarations
2. Ensure shared functions are centralized in `src/utils.ts`
3. Verify imports are correct in all modules
4. Run `npm run build` to see TypeScript errors

This context file should be updated whenever significant changes are made to the architecture, major bugs are fixed, or new features are implemented.