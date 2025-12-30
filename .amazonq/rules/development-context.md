# JSON to Layers Plugin - Development Context

## Architecture Overview

**For detailed architecture and module responsibilities, see [`src/README.md`](src/README.md)**

- **Build System**: Rollup bundler with TypeScript support and debug data injection
- **Testing**: Jest with TypeScript support, 88% coverage
- **Pipeline**: Preprocessor → Node-Factory → Post-Processor → Ready in Figma

### Key Modules
1. **`src/main.ts`**: Plugin entry point routing (debug vs production modes)
2. **`src/core-processor.ts`**: Pure data processing logic:
   - Main processing pipeline (processData function)
   - Recursive node creation (drawNode, processChildren)
   - Returns structured ProcessingResult
3. **`src/ui-controller.ts`**: UI interaction and message handling:
   - UI display and message routing
   - Extractor script display functionality
   - Processing results presentation
4. **`src/preprocessor/`**: Modular data transformation pipeline:
   - `index.ts` - Main pipeline orchestration (preprocessData function)
   - `validation.ts` - Input validation, bounds checking, circular reference detection
   - `units.ts` - CSS unit conversion (convertUnits, parseValueAndUnit)
   - `layout.ts` - Layout conflict resolution, positioning normalization, layout configuration with display-specific helpers
   - `optimization.ts` - Node optimization, margin collapse, text merging
   - `css-conversion.ts` - CSS-to-Figma property mapping (alignment, colors)
5. **`src/layout-rules.ts`**: Centralized layout rules system with complete CSS display type to Figma layout mapping
6. **`src/node-factory.ts`**: Figma node creation and intrinsic properties
7. **`src/post-processor.ts`**: Layout relationships and constraints requiring full tree
   - Grid row sizing fixes for `repeat(auto-fit, minmax(...))` patterns
   - Calculates correct row count: `Math.ceil(childrenCount / columnsCount)`
8. **`src/utils.ts`**: Centralized utility functions with focused helper functions for gradient parsing, font validation, data validation, and performance monitoring
9. **`src/types.ts`**: TypeScript interfaces supporting `string | number` for CSS properties, UI messages, and processing results
10. **`src/error-handler.ts`**: Centralized error handling and graceful degradation

## Development Standards & Patterns

### Quality & Maintenance
- **No Broken Windows**: Fix build errors immediately - Rollup will catch dependency issues
- **DRY Principle**: Before adding functions, check if logic exists in `src/utils.ts`
- **Test-First**: Add tests to `test/` directory before implementing features. make sure a test properly fails, then make it pass.

### Code Design
- **Architecture Separation**: Follow the golden rule in `src/README.md` - intrinsic properties in node-factory, relationships in post-processor
- **Centralized Utilities**: All shared functions go in `src/utils.ts` - Rollup handles proper bundling
- **Function Extraction**: Complex functions broken into focused helpers following stepdown rule
- **Type Safety**: Use helper functions for string/number conversion, never assume types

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

#### Performance Monitoring
- **PerformanceLogger**: Use `PerformanceLogger.time()` for sync operations, `PerformanceLogger.timeAsync()` for async
- **Font Cache Stats**: Use `getFontCacheStats()` to monitor cache performance
- **Automatic Warnings**: System automatically warns about large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)
- **Console Output**: Performance metrics appear in browser DevTools console when running plugin

#### Layout System Architecture (Phase 1 Implementation)
- **Canvas-Attached Processing**: Nodes created directly on canvas for stability (detached root pattern attempted but reverted due to Figma API limitations)
- **Figma API Limitation Discovered**: `parentNode.appendChild(node)` fails when parent is detached; `frame.remove()` invalidates node IDs
- **Two-Pass Processing**: Structure phase (layoutMode) + Sizing phase (layoutSizing shorthands) for parent-child dependencies
- **Smart Sizing Detection**: Layout-specific rules (Block: FILL/HUG, Flex: conflict resolution, Grid: Fill + minWidth)
- **CSS Grid Auto-fit Support**: `repeat(auto-fit, minmax(300px, 1fr))` detection and automatic row sizing
- **Sizing Conflict Resolution**: Auto-detect HUG parent + FILL/flex-grow child conflicts, convert child to HUG to force parent growth
- **Performance Patterns**: Use `layoutSizingHorizontal/Vertical` shorthands, ban read-after-write operations

#### Layout Mode Specifications
- **Block Layout**: `layoutMode: 'VERTICAL'`, `layoutSizingHorizontal: 'FILL'`, `layoutSizingVertical: 'HUG'`, margin collapse = max(adjacent)
- **Inline-Block Layout**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`, HTML gaps → itemSpacing
- **Flexbox Layout**: HUG when adapting to children, FILL when defining structure, prevent "HUG + FILL" deadlocks
- **CSS Grid Layout**: Use Fill + minWidth strategy, avoid CSS "min-width: auto" blowout behavior, proper space distribution algorithm
- **CSS Grid Auto-fit**: `repeat(auto-fit, minmax(300px, 1fr))` creates correct row count (2x1 vs 2x2) via post-processor

#### Sizing Conflict Resolution System
- **Problem**: HUG parents + FILL/flex-grow children create circular dependencies (no space to fill)
- **Detection**: `validateSizingConstraints()` in post-processor identifies deadlocks
- **Solution**: Convert child from FILL/flex-grow → HUG to force parent growth
- **Scope**: Handles both `figmaLayoutSizing*: 'FILL'` and `figmaLayoutGrow > 0` cases
- **Smart Exceptions**: Respects `clipsContent: true` and `flexWrap: 'wrap'`
- **Property Cleanup**: Removes conflicting `figmaLayoutGrow` and `figmaLayoutAlign` when converting
- **Gradient Parsing**: `parseLinearGradient()` and `parseRadialGradient()` use focused helpers
- **Font Validation**: `validateFontAvailability()` broken into cache, retry, and fallback helpers
- **Layout Configuration**: `calculateFigmaLayoutConfig()` uses display-specific configuration functions
- **Pattern**: Main functions read like "table of contents", helpers handle implementation details

#### Modifying Architecture
1. Check `src/README.md` for module responsibilities
2. Follow the golden rule: intrinsic properties → node-factory, relationships → post-processor
3. Update relevant module and add tests
4. Verify with `npm run build`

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
- **Font Availability**: No validation before loading - handle gracefully
- **Large JSON Performance**: Optimize for structures with >1000 nodes

## Quick Decision Framework

### When Adding Features
1. Check `src/README.md` for correct module placement
2. Are shared functions centralized in utils.ts?
3. Does it maintain CSS compliance?
4. Are there comprehensive tests?
5. Does `npm run build` pass?

### When Debugging
1. Run `npm run build` to see Rollup bundling errors
2. Check `src/README.md` for module responsibilities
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
- Located in `src/utils.ts` with focused helper functions for cache, retry, and fallback handling
- **LRU Font Cache**: 100-font limit with automatic eviction prevents memory leaks
- **Cache Statistics**: `getFontCacheStats()` provides hits, misses, size, and hit rate metrics

#### CSS Unit Conversion
- Context-aware percentage conversion using parent dimensions
- Supports px, %, em, rem, vw, vh units
- `convertUnits()` and `convertToPixels()` functions in preprocessor

#### CSS Gradient Parsing
- Linear and radial gradient support with focused helper functions
- `parseLinearGradient()` and `parseRadialGradient()` use extracted helpers for content parsing, angle calculation, and transform generation
- Located in `src/utils.ts`

#### Type Safety
- Helper functions: `isPositiveNumber()`, `toNumber()` for string/number conversion
- NodeData interface supports `string | number` for CSS properties
- Centralized in `src/utils.ts` to avoid build duplicates

#### Performance Monitoring
- **PerformanceLogger**: `time()` and `timeAsync()` methods for operation timing
- **Automatic Warnings**: Large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)
- **Font Cache Monitoring**: Tracks hit/miss rates, warns when performance drops (<50% hit rate)
- **Console Output**: All metrics logged to browser DevTools console

#### Build System Benefits
- Rollup handles proper dependency resolution (no function duplication)
- Built-in watch mode for development
- Tree-shaking eliminates unused code
- Standard tooling vs custom scripts

### Known Issues & Limitations
- **Font Availability**: No validation of font availability before loading
- **Visual Regression Testing**: Not yet implemented (planned MCP-based)
- **Detached Root Pattern**: Cannot be implemented due to Figma API limitation - `appendChild()` requires parent attached to document
- **Performance Optimization**: Canvas-attached processing used instead of detached root for stability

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
├── src/                    # Source modules (see src/README.md for details)
│   ├── main.ts            # Plugin entry point routing
│   ├── core-processor.ts  # Pure data processing logic
│   ├── ui-controller.ts   # UI interaction and message handling
│   ├── preprocessor/       # Modular data transformation pipeline
│   │   ├── index.ts        # Main pipeline orchestration
│   │   ├── validation.ts   # Input validation and bounds checking
│   │   ├── units.ts        # CSS unit conversion functions
│   │   ├── layout.ts       # Layout conflict resolution with display-specific helpers
│   │   ├── optimization.ts # Node optimization and merging
│   │   └── css-conversion.ts # CSS-to-Figma property mapping
│   ├── layout-rules.ts     # Centralized layout rules system
│   ├── node-factory.ts     # Figma node creation
│   ├── post-processor.ts   # Layout relationships
│   ├── utils.ts           # Centralized utilities with focused helper functions
│   ├── types.ts           # TypeScript interfaces
│   └── error-handler.ts   # Centralized error handling
├── plugin/                # Figma plugin files
│   ├── code.js           # Compiled JavaScript (generated)
│   ├── ui.html           # Plugin UI
│   └── manifest.json     # Plugin manifest
├── test/                  # Test files
│   ├── preprocessor.test.ts
│   ├── utils.test.ts
│   └── fixtures/         # Test data
└── rollup.config.js      # Rollup configuration
```

## Quick Reference Commands

### Common Tasks
- **Add new utility function**: Add to `src/utils.ts` + test in `test/utils.test.ts`
- **Modify preprocessing logic**: Check appropriate module in `src/preprocessor/` directory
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