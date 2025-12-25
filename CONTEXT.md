# JSON to Layers Plugin - Context Reference

## Current Project State

### Architecture Overview
- **Main Plugin**: `plugin/code.ts` (bundled from `src/` modules using Rollup)
- **Build System**: Rollup bundler with TypeScript support and debug data injection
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

## Development Standards & Patterns

### Quality & Maintenance
- **No Broken Windows**: Fix build errors immediately - Rollup will catch dependency issues
- **DRY Principle**: Before adding functions, check if logic exists in `src/utils.ts`
- **Test-First**: Add tests to `test/` directory before implementing features. make sure a test properly fails, then make it pass.

### Code Design
- **Centralized Utilities**: All shared functions go in `src/utils.ts` - Rollup handles proper bundling
- **Type Safety**: Use helper functions for string/number conversion, never assume types
- **Preprocessing Order**: Maintain the 11-step pipeline order - changes require updating both implementation and tests

### Implementation Guidelines
- **Build Verification**: Always run `npm run build` after changes to catch TypeScript errors
- **Test Coverage**: Maintain >85% coverage, add edge cases for CSS parsing and unit conversion
- **Error Handling**: Fail early with descriptive errors, especially for invalid CSS values

### Project-Specific Patterns

#### Adding New Utility Functions
1. Add to `src/utils.ts`
2. Add comprehensive tests to `test/utils.test.ts`
3. Import in other modules (never duplicate)
4. Run `npm run build` to verify no conflicts

#### Modifying Preprocessing
1. Update `src/preprocessor.ts`
2. Maintain step order (especially margin collapse before wrapping)
3. Add tests to `test/preprocessor.test.ts`
4. Verify with real-world CSS scenarios

#### Handling CSS Properties
- Support both string and number values
- Use `toNumber()` for arithmetic operations
- Use `isPositiveNumber()` for validation
- Convert units with parent context when available

### Testing Standards
- **Edge Cases**: Test boundary conditions (zero dimensions, invalid CSS, missing properties)
- **CSS Compliance**: Test against real browser behavior for margin collapse, font weights, unit conversion
- **Build Integration**: Ensure tests work with Rollup bundler system

### Known Limitations to Work Around
- **Flex Margin Conflicts**: Margin wrappers interfere with flex layout - document workarounds
- **Font Availability**: No validation before loading - handle gracefully
- **Large JSON Performance**: Optimize for structures with >1000 nodes

## Quick Decision Framework

### When Adding Features
1. Does it fit the 11-step preprocessing pipeline?
2. Are shared functions centralized in utils.ts?
3. Does it maintain CSS compliance?
4. Are there comprehensive tests?
5. Does `npm run build` pass?

### When Debugging
1. Run `npm run build` to see Rollup bundling errors
2. Verify preprocessing step order
3. Confirm type conversions use helper functions
4. Test with edge case CSS values

### When Refactoring
1. Maintain existing test coverage
2. Preserve CSS compliance behavior
3. Rollup handles dependency resolution automatically
4. Update both implementation and tests together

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

#### Build System Benefits
- Rollup handles proper dependency resolution (no function duplication)
- Built-in watch mode for development
- Tree-shaking eliminates unused code
- Standard tooling vs custom scripts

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
npm run build    # Build with Rollup
npm run watch    # Rollup watch mode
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
│   ├── code.ts           # Bundled source (generated by Rollup)
│   ├── code.js           # Compiled JavaScript
│   ├── ui.html           # Plugin UI
│   └── manifest.json     # Plugin manifest
├── test/                  # Test files
│   ├── preprocessor.test.ts
│   ├── utils.test.ts
│   └── fixtures/         # Test data
├── rollup.config.js      # Rollup configuration
└── scripts/
    └── inject-debug-data.js  # Debug data injection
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
1. Run `npm run build` to see Rollup bundling errors
2. Check `rollup.config.js` for configuration issues
3. Verify imports are correct in all modules
4. Rollup automatically handles dependency resolution

This context file should be updated whenever significant changes are made to the architecture, major bugs are fixed, or new features are implemented.